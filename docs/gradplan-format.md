# The `.gradplan.json` format

"Save plan file" writes this and "Open plan file" reads it. The reader is `src/lib/planFile.js`.

```json
{
  "type": "gradplan",
  "version": 1,
  "saved": "2026-12-26T09:25:10.145Z",
  "plan": {
    "v": 1,
    "blankStart": 1,
    "name": "Example plan",
    "prog": "EE",
    "year": 2024,
    "cur": 6,
    "terms": [1, 2, 3, 4, 5, 6, 7, 8],
    "courses": [
      { "id": "a1b2c3d", "ph": 0, "code": "ES112", "title": "Computing", "cr": 3, "term": 1, "b": "esc", "goal": "", "kind": "course", "plat": "", "okd": 0 }
    ],
    "targets": {},
    "custom": [],
    "goals": ["cse"],
    "touched": 1,
    "t": 1798277029076
  }
}
```

## Plan

| Field | Meaning |
| --- | --- |
| `v` | Plan version. Always 1. |
| `name` | Plan name, up to 60 characters. Optional. |
| `prog` | Programme: `AI`, `CL`, `CE`, `CS`, `EE`, `IC`, `MS` or `ME`. |
| `year` | Admission year, 2022 to 2026. 2024 means AY 2024-25. |
| `cur` | Current semester, or 99 when all are finished. Earlier terms count as done. |
| `terms` | Terms on the board. `n` is semester n. `2y + 0.5` is the summer after year y, so 4.5 is the summer after year 2. |
| `courses` | See below. At most 300. |
| `targets` | Basket credit requirements the student changed, as `{ basketId: credits }`. |
| `custom` | Baskets the student added, as `{ id, name, target }`. |
| `goals` | Minors by id (keys of `MINORS` in `src/data/minors.js`), and `hon` for honours. |
| `blankStart`, `touched`, `t` | Bookkeeping. The reader resets them. |

## Course

| Field | Meaning |
| --- | --- |
| `id` | Unique in the file. Replaced on opening. |
| `ph` | 1 for an empty slot still to choose. May be missing, which means 0. |
| `code` | No spaces, for example `ES112`. Empty is allowed. |
| `title`, `cr` | Title and credits. |
| `term` | A term number, as in `terms`. |
| `b` | Basket id from `basketsFor` in `src/data/programmes.js`, a custom basket id, or `x` for additional credits. |
| `goal` | The minor or honours it counts toward, or empty. |
| `kind` | `course`, `project`, `online`, `special` or `ext` (IN 498). |
| `plat` | For online courses: `nptel`, `coursera`, `edx` or `other`. |
| `okd` | 1 when the department approved it although it is not on the advisory's list. |

## Reading rules

A file is rejected if `type` is not `gradplan`, `v` is not 1, `prog` is unknown or `courses` is not a list. Anything else that is missing or invalid is replaced with a safe default. A course in an unknown basket goes to `x`.
