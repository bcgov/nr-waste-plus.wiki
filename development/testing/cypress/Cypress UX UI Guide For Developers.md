## **Overview**

The UI/UX Quality Check system is implemented using:

- **Cypress custom commands** in `cypress/cypress/support/commands.ts`
- **Design token lookups** in `cypress/cypress/support/tokens.ts`
- **A taxonomy + severity engine** in helper modules
- **Cypress tasks for aggregation** in `cypress/cypress.config.ts`
- **A final JSON report written after the test run**

This document explains how the system works internally.

---

## **1. Cypress Custom Commands**

Each UI/UX check is implemented as a Cypress custom command.  
Commands operate on DOM elements and validate style properties against design tokens.

### **Example: `shouldHaveStyle`**

```ts
Cypress.Commands.add(
  "shouldHaveStyle",
  { prevSubject: "element" },
  (subject, property: string, expected: string) => {
    return cy.wrap(subject).then(($el) => {
      const el = $el[0] as Element;
      const styles = getComputedStyle(el);
      const actual = styles.getPropertyValue(property).trim();
      const taxonomy = getTaxonomy(property);

      cy.task("uiux:record", {
        event: "check",
        type: "style-check",
        taxonomy,
        property,
        expected,
        actual,
        severity: getSeverity(taxonomy, "check"),
        element: el.tagName.toLowerCase(),
        selector: subject.selector,
        scenario: Cypress.currentTest.title,
        feature: Cypress.spec.relative,
        timestamp: Date.now()
      });

      if (actual !== expected) {
        cy.task("uiux:record", {
          event: "violation",
          type: "style-mismatch",
          taxonomy,
          property,
          expected,
          actual,
          severity: getSeverity(taxonomy, "violation"),
          element: el.tagName.toLowerCase(),
          selector: subject.selector,
          scenario: Cypress.currentTest.title,
          feature: Cypress.spec.relative,
          timestamp: Date.now()
        });
      }

      expect(actual).to.equal(expected);
      return $el;
    });
  }
);
```

### **Other Commands**

- `shouldHaveAllStylesFromToken`  
- `shouldUseTokenStyle`  
- Variants for checking elements by text  

All follow the same pattern:

1. Wrap the subject  
2. Extract computed styles  
3. Compare against expected token values  
4. Emit events via `cy.task("uiux:record")`  
5. Assert using Cypress  

---

## **2. Taxonomy Engine**

Maps CSS properties to categories:

```ts
const UX_TAXONOMY_MAP = {
  "font-size": "typography",
  "font-weight": "typography",
  "line-height": "typography",
  "color": "color",
  "background-color": "color",
  "padding": "spacing",
  "margin": "spacing",
  "border-color": "border",
  "border-radius": "border"
};

const getTaxonomy = (property) =>
  UX_TAXONOMY_MAP[property] || "style-mismatch";
```

---

## **3. Severity Engine**

Assigns severity based on taxonomy:

```ts
const UX_SEVERITY_MAP = {
  "color": "critical",
  "typography": "major",
  "spacing": "minor",
  "border": "minor",
  "token-missing": "major",
  "style-mismatch": "major"
};

const getSeverity = (taxonomy, event) => {
  if (event === "check") return "info";
  return UX_SEVERITY_MAP[taxonomy] || "major";
};
```

---

## **4. Cypress Tasks (Aggregation Layer)**

### **Recording events**

The tasks are defined in `cypress/cypress.config.ts`:

```ts
on("task", {
  "uiux:record"(payload) {
    uiuxResults.push(payload);
    return null;
  },

  "uiux:reset"() {
    uiuxResults = [];
    return null;
  }
});
```

### **Final report generation**

```ts
on("after:run", () => {
  fs.mkdirSync(path.dirname(UIUX_REPORT_FILE), { recursive: true });

  fs.writeFileSync(
    UIUX_REPORT_FILE,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        checks: uiuxResults
      },
      null,
      2
    ),
    "utf8"
  );
});
```

---

## **5. Report Structure**

The final JSON report is written to `cypress/reports/uiux/uiux-results.json`:

```json
{
  "generatedAt": "2026-03-24T20:12:00Z",
  "checks": [
    {
      "event": "violation",
      "type": "style-mismatch",
      "taxonomy": "typography",
      "property": "font-size",
      "expected": "16px",
      "actual": "14px",
      "severity": "major",
      "selector": ".login-btn",
      "scenario": "User logs in",
      "feature": "login.feature"
    }
  ]
}
```

This file is consumed by `cypress/scripts/modules/uiuxModule.js` to generate:

- Markdown summaries (`summary.md`)  
- PR comments  
- Quality dashboards  
- Quality gates  

---

## **6. Key Technical Principles**

- All commands must return a Cypress chain (`cy.wrap().then()`)  
- `prevSubject: "element"` is required for typed commands  
- `cy.task()` must be inside the Cypress chain  
- The Node process resets between spec files  
- Reports are written only once in `after:run`  

---

## **7. File Structure**

The UI/UX quality check system consists of these files:

| File | Purpose |
| --- | --- |
| `cypress/cypress/support/commands.ts` | Custom Cypress commands for UI/UX checks |
| `cypress/cypress/support/helpers/tokens.helpers.ts` | Design token definitions and utilities |
| `cypress/cypress/support/helpers/designTokens.helpers.ts` | Design token validation logic |
| `cypress/cypress/support/helpers/elements.helpers.ts` | Element resolution for natural language targeting |
| `cypress/cypress/support/helpers/uxui.helpers.ts` | UI/UX helper functions |
| `cypress/cypress/support/step_definitions/steps/uiux.steps.ts` | UI/UX Gherkin steps |
| `cypress/cypress/support/step_definitions/steps/designTokens.steps.ts` | Design token Gherkin steps |
| `cypress/cypress.config.ts` | Task definitions and report generation |
| `cypress/scripts/modules/uiuxModule.js` | UI/UX report parsing |
| `cypress/reports/uiux/uiux-results.json` | Generated UI/UX results |

---

## **8. Extensibility**

The system is designed to support:

- Additional taxonomies  
- Additional severity rules  
- New UI/UX commands  
- Screenshot linking  
- Visual diffs  
- Trend analysis  
- Unified quality reports