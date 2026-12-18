# BIDA: Course Management System with a MongoDB Query Lab

A web application built on **Node.js, Express and MongoDB** that models an online-course platform and doubles as an interactive environment for learning MongoDB queries and aggregations.

## What it does

- **Course platform data model** with seven collections: `categories`, `courses`, `instructors`, `students`, `enrollments`, `payments` and `reviews`, with schema validation applied.
- **Query Lab:** run MongoDB queries and aggregation pipelines against the live dataset and see the results and an explanation of the query logic.
- **Terminal:** a browser-based shell for running `mongosh`-style commands.
- **MongoDB tutorial and quiz:** guided lessons and self-check questions on the same dataset.
- **Data generator:** a Python script that produces a realistic synthetic dataset, downloadable from the app.
- **Project documentation page** built into the app.

## Tech stack

Node.js · Express 5 · MongoDB (official driver) · EJS templates · Python (data generation)

## Getting started

### Option A: automated setup (Windows)

Run `setup.bat` as Administrator. It installs Node.js and MongoDB if they are missing, installs the dependencies and imports the sample database.

### Option B: manual setup

Prerequisites: [Node.js LTS](https://nodejs.org/) and [MongoDB Community Server](https://www.mongodb.com/try/download/community).

```bash
git clone https://github.com/Yasser-VL/BIDA-Project.git
cd BIDA-Project/webapp
npm install
```

Import the sample data with `import_data.bat` (Windows), or with `mongoimport` for each file in `data/exported_extended_json/`. Then start the server:

```bash
npm start
```

Open <http://localhost:3000>.

## Project structure

```
data/exported_extended_json/   sample dataset (one JSON file per collection)
queries/                       the project's reference queries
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
