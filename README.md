## Docker Compose

Run the PostgreSQL, Go backend, and Next.js frontend together:

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8080
- PostgreSQL: localhost:5432

Stop and remove the containers while preserving database data:

```bash
docker compose down
```

## Development Challenges

Several challenges affected the project implementation process:

- It was not possible to focus 100% on the project because of scheduled events and ceremonies.
- The received deadline information did not match the deadline stated in the official letter.
- A misconception about the technical test theme slowed down the work and required additional time to clarify and adjust the implementation direction.

## Project Trade-offs

The following trade-offs were made to complete the project within the available time:

- The overall implementation took longer than ideal.
- Unit tests or a comprehensive testing suite are not included.
- The commit history is somewhat messy because of the need to prioritize working features and meet the deadline.
- Feedback handling may not covered comprehensively, including some error scenarios that are not handled consistently across the API and UI.

