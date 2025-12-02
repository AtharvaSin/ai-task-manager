# ADR Template

Use this template when creating new Architecture Decision Records.

---

## ADR-XXX: [Short Descriptive Title]

**Date:** YYYY-MM-DD
**Status:** Proposed | Accepted | Deprecated | Superseded by ADR-XXX
**Deciders:** [List of people/roles involved in decision]

### Context

[Describe the issue motivating this decision and the forces at play]

**Problem Statement:**
What specific problem are we trying to solve?

**Constraints:**
- [Constraint 1]
- [Constraint 2]

**Forces:**
- [Force 1 - e.g., performance requirements]
- [Force 2 - e.g., team expertise]

### Decision

[Describe the change that we're proposing or have agreed to implement]

**We will:**
[Specific action being taken]

**This means:**
- [Implication 1]
- [Implication 2]
- [Implication 3]

### Alternatives Considered

#### Option 1: [Name]
**Description:** [Brief description]

**Pros:**
- [Pro 1]
- [Pro 2]

**Cons:**
- [Con 1]
- [Con 2]

**Why not chosen:** [Reason]

#### Option 2: [Name]
**Description:** [Brief description]

**Pros:**
- [Pro 1]

**Cons:**
- [Con 1]

**Why not chosen:** [Reason]

### Consequences

#### Positive
- [Benefit 1]
- [Benefit 2]
- [Benefit 3]

#### Negative
- [Drawback 1]
  - **Mitigation:** [How we'll address this]
- [Drawback 2]
  - **Mitigation:** [How we'll address this]

#### Neutral
- [Side effect that is neither explicitly good nor bad]

### Implementation Notes

[Technical details about how this decision will be implemented]

**Steps:**
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Timeline:** [If applicable]

**Dependencies:** [Other decisions or work this depends on]

### Validation

[How we'll know if this decision was the right one]

**Success Criteria:**
- [ ] [Metric or outcome 1]
- [ ] [Metric or outcome 2]

**Review Date:** [When to reassess this decision]

### References

- [Link to related documentation]
- [Link to research or articles]
- [Link to related ADRs]

### Update History

| Date | Author | Change |
|------|--------|--------|
| YYYY-MM-DD | [Name] | Initial decision |

---

## Quick Reference: Status Values

- **Proposed**: Under discussion, not yet decided
- **Accepted**: Decision made and being implemented
- **Deprecated**: No longer recommended, but not superseded
- **Superseded by ADR-XXX**: Replaced by a newer decision

## Tips for Good ADRs

1. **Be specific**: Vague decisions are hard to follow
2. **Explain the "why"**: Context matters more than the decision itself
3. **List alternatives**: Shows thorough consideration
4. **Acknowledge trade-offs**: All decisions have cons
5. **Keep it concise**: ADRs should be readable in 5 minutes
6. **Update, don't delete**: Mark as superseded, link to new ADR
