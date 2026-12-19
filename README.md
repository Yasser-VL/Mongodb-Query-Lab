# MongoDB Query Lab

A hands-on training lab for learning MongoDB. It pairs a realistic sample database with an interactive web app where you can write queries and aggregation pipelines, see the results straight away, and learn why they behave the way they do.

The sample data models an online-course platform (courses, students, enrollments, payments, reviews). It exists to give the exercises something to work on; the app is a learning tool, not a course-management system.

## What it does

- **Query Lab:** run MongoDB queries and aggregation pipelines against the sample dataset and see the results together with an explanation of the query logic.
- **Tutorial and quiz:** guided lessons on MongoDB concepts and architecture, with self-check questions on the same dataset.
- **Realistic practice data:** seven related collections (`categories`, `courses`, `instructors`, `students`, `enrollments`, `payments`, `reviews`) with schema validation, so joins, grouping and `$lookup` pipelines have real relationships to work with.
- **Data generator:** a Python script that produces the synthetic dataset, downloadable from the app.
- **Terminal (opt-in):** a browser-based shell for running `mongosh`-style commands. Disabled by default; see [Security](#security).
- **Reference queries:** worked examples in `queries/`, plus the lab's own documentation page.

## Tech stack

Node.js · Express 5 · MongoDB (official driver) · EJS templates · Python (data generation)

## Getting started

### Option A: automated setup (Windows)

Run `setup.bat` as Administrator. It installs Node.js and MongoDB if they are missing, installs the dependencies and imports the sample database.

### Option B: manual setup

Prerequisites: [Node.js 20 or newer](https://nodejs.org/) and [MongoDB Community Server](https://www.mongodb.com/try/download/community).

```bash
git clone https://github.com/Yasser-VL/mongodb-query-lab.git
cd mongodb-query-lab/webapp
npm install
```

Import the sample data with `import_data.bat` (Windows), or with `mongoimport` for each file in `data/exported_extended_json/`. Then start the server:

```bash
npm start
```

Open <http://localhost:3000>.

## Configuration

Everything has a working default for a local run. Override with environment variables (see `.env.example`):

| Variable | Default | Purpose |
|---|---|---|
| `MONGO_URL` | `mongodb://127.0.0.1:27017` | MongoDB connection string |
| `DB_NAME` | `Bida` | Database name |
| `HOST` | `127.0.0.1` | Interface to listen on |
| `PORT` | `3000` | Port to listen on |
| `ENABLE_TERMINAL` | off | Set to `true` to enable the Terminal page |

## Security

This is a teaching tool, so it deliberately lets users run queries. To keep that safe:

- The server listens on `127.0.0.1` only by default, so it is not reachable from other machines.
- The **Terminal** page can run shell commands and JavaScript on the host. It is off unless you start the server with `ENABLE_TERMINAL=true`, and the server refuses to start with it enabled on a non-loopback `HOST`.
- The **Query Lab** does not evaluate user input as code. Queries are parsed as data (JSON5) and only the seven sample collections are allowed.
- The **Reset database** button drops and re-imports the lab collections. Do not expose this app to untrusted users.

## Tests

```bash
cd webapp
npm test
```

The tests run the Express routes against an in-memory stand-in for MongoDB, so no database is needed. They cover page rendering, the stats endpoint, how raw queries are translated into driver calls, rejection of unknown collections and malformed input, the guarantee that query arguments are never executed as code, and the Terminal safeguards. They run on every push through GitHub Actions.

## Project structure

```
data/exported_extended_json/   sample dataset (one JSON file per collection)
queries/                       worked example queries
scripts/                       data generation and query verification scripts
webapp/                        Express application
  server.js                    routes and the query-execution API
  views/                       EJS pages (query lab, tutorial, quiz, terminal, docs)
  public/                      static assets
```

## Regenerating the dataset

```bash
python scripts/generate_data.py
```

## Author

Yasser Boulkhodra · [GitHub](https://github.com/Yasser-VL)
