#!/usr/bin/env python3
"""
Convert wikilinks ([[Target|Display]]) to standard markdown links ([Display](Target))
in a GitHub wiki repository.

Usage:
    python3 convert_wikilinks.py --dry-run   # preview only
    python3 convert_wikilinks.py --apply     # write changes
"""

import argparse
import os
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent


def is_inside_code_block(lines, index):
    """Check if line at `index` is inside a fenced or indented code block."""
    in_fenced = False
    fence_char = None
    for i in range(index + 1):
        stripped = lines[i].strip()
        if not in_fenced:
            if stripped.startswith("```") or stripped.startswith("~~~"):
                in_fenced = True
                fence_char = stripped[0]
        else:
            if stripped.startswith(fence_char * 3) or stripped.startswith(fence_char * 3):
                in_fenced = False
    return in_fenced


def build_file_slug_map():
    """Build a mapping of slugified base name -> actual path for all .md files."""
    slug_map = {}
    case_insensitive_map = {}

    for p in REPO.rglob("*.md"):
        if p.is_dir():
            continue
        stem = p.stem  # filename without .md
        # Convert spaces in actual filename to hyphens for slug matching
        slug = stem.replace(" ", "-")
        rel = p.relative_to(REPO)
        slug_map[slug] = rel
        # Also store case-insensitive version
        slug_lower = slug.lower()
        if slug_lower not in case_insensitive_map:
            case_insensitive_map[slug_lower] = []
        case_insensitive_map[slug_lower].append(slug)

    return slug_map, case_insensitive_map


def resolve_target(target_str, slug_map, case_insensitive_map):
    """
    Resolve a wikilink target to a normalized markdown link target.
    Returns (resolved_target, is_broken) tuple.
    - resolved_target: the normalized target string
    - is_broken: True if the target could not be matched to a real file
    """
    # Handle anchor
    anchor = ""
    if "#" in target_str:
        target_str, anchor = target_str.split("#", 1)
        # Convert anchor to GitHub heading slug (preserve consecutive hyphens)
        anchor = anchor.lower()
        anchor = re.sub(r"[^\w\s-]", "", anchor)
        anchor = anchor.replace(" ", "-")
        anchor = anchor.replace("_", "-")
        anchor = anchor.strip("-")

    # Strip directory path to get base name
    base = target_str.rstrip("/").split("/")[-1] if "/" in target_str else target_str
    # The base is already slugified (hyphens for spaces)
    slug = base

    # Check exact case-sensitive match first
    if slug in slug_map:
        resolved = slug
    else:
        # Try case-insensitive fallback
        slug_lower = slug.lower()
        if slug_lower in case_insensitive_map:
            candidates = case_insensitive_map[slug_lower]
            resolved = candidates[0]
        else:
            return (base, True)  # broken - can't resolve

    if anchor:
        resolved = f"{resolved}#{anchor}"

    return (resolved, False)


def slugify_heading(text):
    """Convert a heading text to a GitHub-flavored anchor slug."""
    slug = text.lower()
    slug = re.sub(r"[^\w\s-]", "", slug)
    slug = slug.replace(" ", "-")
    slug = slug.replace("_", "-")
    slug = re.sub(r"-+", "-", slug).strip("-")
    return slug


def convert_file(filepath, slug_map, case_insensitive_map, dry_run=True):
    """Convert wikilinks in a single .md file. Returns list of changes."""
    rel_path = filepath.relative_to(REPO)
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
        lines = content.split("\n")

    changes = []
    new_lines = list(lines)

    for i, line in enumerate(lines):
        if is_inside_code_block(lines, i):
            continue

        # Match all wikilinks on this line
        wikilink_pattern = re.compile(r"\[\[([^\[\]]+?)\]\]")
        matches = list(wikilink_pattern.finditer(line))

        for match in matches:
            orig = match.group(0)
            inner = match.group(1)

            # Parse inner content: [[Target|Display]] or [[Target]]
            display = None
            target = inner
            if "|" in inner:
                parts = inner.split("|", 1)
                target = parts[0]
                display = parts[1]

            if display:
                display_text = display
            else:
                page_name = target.rstrip("/").split("/")[-1]
                display_text = page_name.replace("-", " ")

            resolved, is_broken = resolve_target(target, slug_map, case_insensitive_map)

            if is_broken:
                replacement = f"{orig}<!-- TODO: broken link, could not resolve \"{target}\" -->"
                status = "BROKEN"
            else:
                replacement = f"[{display_text}]({resolved})"
                status = "OK"

            changes.append({
                "file": str(rel_path),
                "line": i + 1,
                "old": orig,
                "new": replacement,
                "status": status,
            })

            # Apply replacement (handle multiple matches per line)
            new_lines[i] = new_lines[i].replace(orig, replacement, 1)

    if not dry_run and changes:
        new_content = "\n".join(new_lines)
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(new_content)

    return changes


def normalize_markdown_links(filepath, slug_map, case_insensitive_map, dry_run=True):
    """
    Normalize existing standard markdown links that point to .md files
    with relative/full paths instead of bare filenames.
    """
    rel_path = filepath.relative_to(REPO)
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
        lines = content.split("\n")

    changes = []
    new_lines = list(lines)

    md_link_pattern = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")

    for i, line in enumerate(lines):
        if is_inside_code_block(lines, i):
            continue

        for match in md_link_pattern.finditer(line):
            full_match = match.group(0)
            link_text = match.group(1)
            url = match.group(2)

            # Skip external URLs and anchors
            if url.startswith("http://") or url.startswith("https://") or url.startswith("mailto:") or url.startswith("#"):
                continue

            # Check if this looks like a wiki page reference (ends with .md or looks like a page name)
            if not url.endswith(".md") and "/" not in url:
                continue  # already a bare filename, skip

            # Extract potential page reference
            base = url.rstrip("/").split("/")[-1]
            slug_candidate = base.replace(".md", "").replace(" ", "-")

            if slug_candidate in slug_map:
                resolved = slug_candidate
                replacement = f"[{link_text}]({resolved})"
                if replacement != full_match:
                    changes.append({
                        "file": str(rel_path),
                        "line": i + 1,
                        "old": full_match,
                        "new": replacement,
                        "status": "NORMALIZED",
                    })
                    new_lines[i] = new_lines[i].replace(full_match, replacement, 1)

    if not dry_run and changes:
        new_content = "\n".join(new_lines)
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(new_content)

    return changes


def main():
    parser = argparse.ArgumentParser(description="Convert wikilinks to markdown links")
    parser.add_argument("--dry-run", action="store_true", default=True,
                        help="Preview changes without writing (default)")
    parser.add_argument("--apply", action="store_true",
                        help="Apply changes to files")
    args = parser.parse_args()

    dry_run = not args.apply

    slug_map, case_insensitive_map = build_file_slug_map()

    print(f"Found {len(slug_map)} .md files in repo")
    print(f"Dry run: {dry_run}")
    print()

    all_changes = []
    broken_count = 0
    ok_count = 0
    normalized_count = 0

    md_files = sorted(REPO.rglob("*.md"))

    for filepath in md_files:
        if filepath.is_dir():
            continue
        changes = convert_file(filepath, slug_map, case_insensitive_map, dry_run=dry_run)
        all_changes.extend(changes)
        for c in changes:
            if c["status"] == "BROKEN":
                broken_count += 1
            else:
                ok_count += 1

        # Also normalize existing markdown links
        norm_changes = normalize_markdown_links(
            filepath, slug_map, case_insensitive_map, dry_run=dry_run
        )
        all_changes.extend(norm_changes)
        normalized_count += len(norm_changes)

    # Print report
    print("=" * 80)
    print("CONVERSION REPORT")
    print("=" * 80)

    if not all_changes:
        print("No changes needed.")
        return

    current_file = None
    for c in all_changes:
        if c["file"] != current_file:
            current_file = c["file"]
            print(f"\n--- {current_file} ---")
        print(f"  L{c['line']}: [{c['status']}] {c['old']} -> {c['new']}")

    print()
    print("=" * 80)
    print(f"SUMMARY:")
    print(f"  Total links processed: {len(all_changes)}")
    print(f"  Converted OK:          {ok_count}")
    print(f"  Normalized:            {normalized_count}")
    print(f"  Broken (TODOs added):  {broken_count}")
    print(f"  Files modified:        {len(set(c['file'] for c in all_changes))}")
    print("=" * 80)


if __name__ == "__main__":
    main()
