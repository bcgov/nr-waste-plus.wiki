#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage:
  ./postgres-13-to-17-openshift-migrate.sh --namespace <namespace> --mode <backup|restore> [--deployment <deployment-name>] [--backup-file <path>]

Examples:
  ./postgres-13-to-17-openshift-migrate.sh --namespace dev --mode backup
  ./postgres-13-to-17-openshift-migrate.sh --namespace dev --mode restore --backup-file ./backups/dev/nr-waste-plus-pr-123-database-20260702-120000.sql

Notes:
  - The script assumes you are already logged in with 'oc'.
  - It will discover the database deployment/pod in the selected namespace automatically when possible.
  - Credentials are read from secretKeyRef env sources first, then from literal env values on the
    container, then fall back to the official postgres image defaults (POSTGRES_USER=postgres,
    POSTGRES_DB=<user>, POSTGRES_PASSWORD unset -> trust/peer auth).
  - Backups use pg_dump --clean --if-exists (single-database dump, not the whole cluster), so
    restores are idempotent and never touch roles or the database container itself - only the
    objects inside it.
  - Server version (13 vs 17) is detected on both ends and a warning is shown on mismatch.
EOF
}

namespace=""
mode=""
deployment=""
backup_file=""
backup_dir="./backups"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --namespace)
      namespace="${2:-}"; shift 2 ;;
    --mode)
      mode="${2:-}"; shift 2 ;;
    --deployment)
      deployment="${2:-}"; shift 2 ;;
    --backup-file)
      backup_file="${2:-}"; shift 2 ;;
    --backup-dir)
      backup_dir="${2:-}"; shift 2 ;;
    -h|--help)
      usage; exit 0 ;;
    *)
      echo "Unknown argument: $1" >&2; usage >&2; exit 1 ;;
  esac
done

if ! command -v oc >/dev/null 2>&1; then
  echo "OpenShift CLI 'oc' is required but was not found." >&2
  exit 1
fi

if [[ -z "$namespace" ]]; then
  read -rp "OpenShift namespace: " namespace
fi

if [[ -z "$mode" ]]; then
  read -rp "Phase [backup|restore]: " mode
fi

case "$mode" in
  backup|restore) ;;
  *) echo "Mode must be 'backup' or 'restore'." >&2; exit 1 ;;
esac

if ! oc project "$namespace" >/dev/null 2>&1; then
  echo "Unable to switch to namespace '$namespace'." >&2
  echo "Please ensure you are logged in with 'oc login' and the namespace exists." >&2
  exit 1
fi

if [[ -z "$deployment" ]]; then
  candidate_output="$(oc get deployments -o jsonpath='{range .items[*]}{.metadata.name}{"\n"}{end}' 2>/dev/null | grep -E '(^|-)database$|database-' || true)"
  candidate_list=""
  if [[ -n "$candidate_output" ]]; then
    candidate_list="$(printf '%s\n' "$candidate_output" | sed '/^$/d')"
  fi

  if [[ -z "$candidate_list" ]]; then
    echo "No database deployment found in namespace '$namespace'." >&2
    echo "Try passing --deployment <name> explicitly." >&2
    exit 1
  fi

  candidate_count=$(printf '%s\n' "$candidate_list" | sed '/^$/d' | wc -l | tr -d ' ')
  if [[ "$candidate_count" -eq 1 ]]; then
    deployment="$(printf '%s\n' "$candidate_list" | head -n 1)"
  else
    echo "Multiple candidate database deployments were found:"
    printf '%s\n' "$candidate_list" | while IFS= read -r candidate; do
      echo "  - $candidate"
    done
    read -rp "Select deployment name: " deployment
  fi
fi

pod=""
if pod=$(oc get pods -l deployment="$deployment" -o jsonpath='{.items[0].metadata.name}' 2>/dev/null); then
  :
fi

if [[ -z "$pod" ]]; then
  pod=$(oc get pods -o jsonpath='{range .items[*]}{.metadata.name}{"\n"}{end}' 2>/dev/null | grep "${deployment}" || true)
fi

if [[ -z "$pod" ]]; then
  echo "Unable to find a pod for deployment '$deployment'." >&2
  exit 1
fi

echo "Using deployment: $deployment"
echo "Using pod: $pod"

# --- Credential discovery -------------------------------------------------
# 1) secretKeyRef-backed env vars (original behavior)
# 2) literal .value env vars on the container
# 3) official postgres image defaults: POSTGRES_USER=postgres,
#    POSTGRES_DB=$POSTGRES_USER, POSTGRES_PASSWORD unset (trust/peer auth)

secret_name_db=""
secret_name_db_key=""
secret_name_user=""
secret_name_user_key=""
secret_name_password=""
secret_name_password_key=""

for entry in $(oc get deployment "$deployment" -o jsonpath='{range .spec.template.spec.containers[0].env[*]}{.name}{"="}{.valueFrom.secretKeyRef.name}{"="}{.valueFrom.secretKeyRef.key}{"\n"}{end}' 2>/dev/null); do
  name="${entry%%=*}"
  rest="${entry#*=}"
  secret="${rest%%=*}"
  key="${rest#*=}"
  case "$name" in
    POSTGRES_DB) [[ -n "$secret" ]] && { secret_name_db="$secret"; secret_name_db_key="$key"; } ;;
    POSTGRES_USER) [[ -n "$secret" ]] && { secret_name_user="$secret"; secret_name_user_key="$key"; } ;;
    POSTGRES_PASSWORD) [[ -n "$secret" ]] && { secret_name_password="$secret"; secret_name_password_key="$key"; } ;;
  esac
done

get_secret_value() {
  local secret_name="$1"
  local key="$2"
  local encoded
  encoded=$(oc get secret "$secret_name" -o jsonpath="{.data.$key}" 2>/dev/null)
  if [[ -z "$encoded" ]]; then
    echo "Missing secret key '$key' in secret '$secret_name'." >&2
    return 1
  fi
  if [[ "$OSTYPE" == "darwin"* ]]; then
    printf '%s' "$encoded" | base64 -D
  else
    printf '%s' "$encoded" | base64 -d
  fi
}

get_literal_env() {
  local var_name="$1"
  oc get deployment "$deployment" \
    -o jsonpath="{range .spec.template.spec.containers[0].env[?(@.name=='${var_name}')]}{.value}{end}" \
    2>/dev/null
}

db_name=""
db_user=""
db_password=""
cred_source="defaults"

if [[ -n "$secret_name_user" ]] && db_user="$(get_secret_value "$secret_name_user" "$secret_name_user_key")"; then
  cred_source="secret"
fi
[[ -z "$db_user" ]] && db_user="$(get_literal_env POSTGRES_USER)"

if [[ -n "$secret_name_db" ]] && db_name="$(get_secret_value "$secret_name_db" "$secret_name_db_key")"; then
  cred_source="secret"
fi
[[ -z "$db_name" ]] && db_name="$(get_literal_env POSTGRES_DB)"

if [[ -n "$secret_name_password" ]] && db_password="$(get_secret_value "$secret_name_password" "$secret_name_password_key")"; then
  cred_source="secret"
fi
[[ -z "$db_password" ]] && db_password="$(get_literal_env POSTGRES_PASSWORD)"

# Official postgres image defaults when nothing was found.
if [[ -z "$db_user" ]]; then
  db_user="postgres"
fi
if [[ -z "$db_name" ]]; then
  db_name="$db_user"
fi
# db_password intentionally left empty if unresolved -> trust/peer auth in-cluster.

if [[ "$cred_source" == "defaults" ]]; then
  echo "Warning: no POSTGRES_DB/POSTGRES_USER/POSTGRES_PASSWORD secretKeyRef or literal env found." >&2
  echo "Falling back to postgres image defaults (user='$db_user', db='$db_name', password=<empty>)." >&2
fi

echo "Using database: $db_name (user: $db_user)"

# --- Version detection -----------------------------------------------------
exec_env_args=(env)
if [[ -n "$db_password" ]]; then
  exec_env_args+=(PGPASSWORD="$db_password")
fi

get_server_version() {
  local target_pod="$1"
  oc exec "$target_pod" -- "${exec_env_args[@]}" sh -c \
    "psql --username='$db_user' --dbname='$db_name' --tuples-only --no-align --command='SHOW server_version_num;'" \
    2>/dev/null | tr -d '[:space:]'
}

server_version_num="$(get_server_version "$pod" || true)"
server_version_major=""
if [[ -n "$server_version_num" ]]; then
  server_version_major="${server_version_num:0:2}"
  echo "Detected PostgreSQL server version on pod: ${server_version_num} (major ${server_version_major})"
else
  echo "Warning: could not detect PostgreSQL server version on pod '$pod'." >&2
fi

mkdir -p "$backup_dir"

if [[ "$mode" == "backup" ]]; then
  timestamp="$(date +%Y%m%d-%H%M%S)"
  version_tag="${server_version_major:-unknown}"
  backup_file="${backup_dir}/${deployment}-pg${version_tag}-${timestamp}.sql"
  echo "Creating backup at $backup_file"
  # --clean --if-exists makes the resulting dump idempotent on restore: it drops
  # existing objects (tables, sequences, etc.) before recreating them instead of
  # erroring on conflicts. --no-owner/--no-privileges avoids failing on ALTER
  # OWNER/GRANT statements if the restoring role isn't a superuser.
  oc exec "$pod" -- "${exec_env_args[@]}" sh -c \
    "pg_dump --username='$db_user' --dbname='$db_name' --clean --if-exists --no-owner --no-privileges" \
    > "$backup_file"
  echo "Backup complete."
  echo "$backup_file"
else
  if [[ -z "$backup_file" ]]; then
    backup_candidates="$(find "$backup_dir" -maxdepth 1 -type f -name '*.sql' 2>/dev/null | sort)"
    if [[ -z "$backup_candidates" ]]; then
      echo "No backup SQL file found in $backup_dir. Pass --backup-file <path> explicitly." >&2
      exit 1
    fi
    backup_file="$(printf '%s\n' "$backup_candidates" | tail -n 1)"
    echo "Using latest backup file: $backup_file"
  fi

  if [[ ! -f "$backup_file" ]]; then
    echo "Backup file not found: $backup_file" >&2
    exit 1
  fi

  # Best-effort: warn if the backup's tagged source version differs from the
  # target's detected version. pg_dumpall's plain-SQL output is generally
  # forward-compatible (older -> newer major version), but a downgrade
  # (newer -> older) is not supported and will likely fail partway through.
  backup_basename="$(basename "$backup_file")"
  if [[ "$backup_basename" =~ -pg([0-9]{2})- ]]; then
    source_version_major="${BASH_REMATCH[1]}"
    if [[ -n "$server_version_major" && "$source_version_major" != "$server_version_major" ]]; then
      if [[ "$source_version_major" -gt "$server_version_major" ]]; then
        echo "ERROR: backup was taken from PostgreSQL $source_version_major but target pod is running $server_version_major." >&2
        echo "Restoring a newer dump into an older server is not supported. Aborting." >&2
        exit 1
      else
        echo "Note: restoring a PostgreSQL $source_version_major dump into a $server_version_major server (upgrade path, expected)."
      fi
    fi
  fi

  echo "Restoring $backup_file into deployment $deployment"
  oc exec -i "$pod" -- "${exec_env_args[@]}" sh -c \
    "psql --set=ON_ERROR_STOP=1 --username='$db_user' --dbname='$db_name'" \
    < "$backup_file"
  echo "Restore complete."
fi