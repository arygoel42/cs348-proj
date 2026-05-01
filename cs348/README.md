# SpendWise - CS348 Stage 3

## AI Usage

- **Which AI tools were used**: Google's Gemini / DeepMind AI assistant was used for development.
- **What tasks the AI assisted with**:
  - Setting up the frontend React TypeScript and components.
  - Designing the SQLite schema over SQLAlchemy and configuring DB setups.
  - Generating SQL indexes for optimization (`app.db` -> `models.py`).
  - Implementing rudimentary SQL protection and backend setup for Stage 3 validation.
  - Explaining transaction choices for the demo.
- **How I verified or modified the AI-generated output**:
  - Validated API calls locally through direct inspection.
  - Inspected the SQLAlchemy documentation to confirm injection defenses were inherent to bindings.
  - Reviewed the data structure indexing in `models.py` to ensure their impact on reports generation queries (using `.explain()` traces on the side to verify indexes take effect).
  - Ensured manual seeding of data aligned realistically with the DB Schema.
