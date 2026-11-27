# CSC452 Final Project: MyRecipe Cookbook App

Act as my full-stack development assistant and programming tutor. Help me build my university final project for CSC452 from scratch, step by step.

## 1. Project Background

I am a Computer Science student at Rangsit University. My final project is to create a Recipe Cookbook mobile application using Flutter and the technologies taught in my CSC452 course.

My professor evaluates individual scores based on:
- Code Difficulty (CRUD, API, Deployment)
- Creativity
- Design (UI/UX)
- Presentation and individual answers to technical questions

The project name is **MyRecipe – Cookbook App**.

## 2. Course Reference Materials

Before implementing the project, read and study these eight CSC452 lecture documents if available in the workspace:

1. `1_CSC452_install.docx`
2. `2_CSC452_Dart.docx`
3. `3_CSC452_Basic Widget.docx`
4. `4_CSC452_Statelesswidget_Tab.docx`
5. `5_CSC452_Statefulwidget.docx`
6. `6_CSC452_HTTP.docx`
7. `7_CSC452_Backend.docx`
8. `8_CSC452_Frontend.docx`

Follow my professor's coding techniques, project structure, and teaching methods wherever possible.

If the documents are unavailable, tell me instead of pretending to have read them.

Keep the code beginner-friendly and suitable for a university student. Avoid unnecessarily advanced frameworks, libraries, and architectural patterns that are not taught in these chapters.

## 3. Technology Stack

Use the following technologies:

- Frontend: Flutter and Dart
- Backend: Node.js and Express.js
- Database: TiDB Cloud (MySQL-compatible)
- Database management: DBeaver
- API: REST API using HTTP and JSON
- Database driver: mysql2
- Backend deployment: Vercel
- Version control: Git and GitHub
- Code editor: Visual Studio Code
- Testing device: Android Emulator or Chrome

The system architecture should be:

Flutter App → Express.js REST API hosted on Vercel → TiDB Cloud Database

DBeaver will be used to manage the database.

## 4. Application Features

### Home Screen
- Display recipe cards with food images.
- Display recipe name, category, and cooking time.
- Search recipes by name.
- Filter recipes by category.
- Open recipe details when a card is selected.

### Recipe Details Screen
- Display recipe image.
- Display recipe name and category.
- Display cooking time.
- Display ingredients.
- Display step-by-step cooking instructions.
- Provide edit, delete, and favorite buttons.

### Add Recipe Screen
- Recipe name input.
- Category selection.
- Ingredients input.
- Cooking instructions input.
- Cooking time input.
- Image URL input.
- Form validation.
- Save recipe to the database using a POST request.

### Edit Recipe Screen
- Load existing recipe information.
- Allow users to modify recipe information.
- Save changes using a PUT request.

### Delete Recipe
- Show a confirmation dialog.
- Delete the recipe using a DELETE request.
- Refresh the recipe list after successful deletion.

### Favorites Screen
- Allow users to mark and unmark favorite recipes.
- Display saved favorite recipes.
- Store favorite status in the database.
- Treat favorites as shared cookbook favorites unless user accounts are implemented.

### Creative Features
- Myanmar food and Thai food categories.
- Search and category filters.
- Cooking time filters.
- Quick and easy recipes.
- Attractive food images.
- Empty-state messages.
- Loading indicators.
- Error messages and retry buttons.

Prioritize working CRUD functionality before implementing additional features.

## 5. Database Design

Database name: `cookbook_db`

Table name: `recipes`

Required columns:

- `id` – INT, primary key, auto increment
- `name` – VARCHAR(150), not null
- `category` – VARCHAR(50), not null
- `ingredients` – TEXT, not null
- `instructions` – TEXT, not null
- `cooking_time` – INT, not null
- `image_url` – TEXT
- `is_favorite` – BOOLEAN, default false
- `created_at` – TIMESTAMP, default current timestamp

Create a SQL file containing the database schema and sample recipes.

Sample recipes should include:

- Mohinga
- Myanmar Tea Leaf Salad
- Pad Thai
- Tom Yum Goong
- Fried Rice
- Chicken Curry
- Mango Sticky Rice
- Spaghetti

Use valid image URLs or provide fallback images when images cannot be loaded.

## 6. Backend Requirements

Create an Express.js backend using:

- express
- mysql2
- cors
- dotenv

Implement these REST API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Test API connection |
| GET | /recipes | Retrieve all recipes |
| GET | /recipes/:id | Retrieve one recipe |
| POST | /recipes | Create a recipe |
| PUT | /recipes/:id | Update a recipe |
| DELETE | /recipes/:id | Delete a recipe |
| PATCH | /recipes/:id/favorite | Update favorite status |

Requirements:

- Use async/await.
- Use parameterized SQL queries.
- Validate request data.
- Return JSON responses.
- Use appropriate HTTP status codes.
- Handle database and API errors.
- Use TLS for the TiDB Cloud connection.
- Store database credentials in environment variables.
- Create a `.env.example` file.
- Never commit real database credentials to GitHub.
- Configure `.gitignore`.
- Add appropriate access protection before deploying writable endpoints publicly.
- Do not embed private server credentials in the Flutter application.

Environment variables:

DB_HOST=
DB_PORT=4000
DB_USER=
DB_PASSWORD=
DB_NAME=cookbook_db

Make the Express.js backend compatible with Vercel deployment.

## 7. Flutter Requirements

Use concepts taught in CSC452:

- MaterialApp
- Scaffold
- AppBar
- StatelessWidget
- StatefulWidget
- setState()
- initState()
- ListView.builder
- GridView.builder
- Card
- Text
- Image.network
- Container
- Row
- Column
- TextFormField
- TextEditingController
- Form validation
- Navigator.push()
- Navigator.pop()
- AlertDialog
- SnackBar
- BottomNavigationBar
- HTTP package
- JSON encoding and decoding
- Future
- async/await

Use simple state management with StatefulWidget and setState().

Avoid Bloc, Riverpod, Provider, Firebase, or other advanced dependencies unless necessary and approved by me.

Use the HTTP package to communicate with the Express.js backend.

## 8. UI/UX Design

Create a modern, clean, attractive cookbook application.

Design preferences:

- App name: MyRecipe
- Primary color: Warm orange (#F97316)
- Background color: Cream (#FFF8F0)
- Secondary color: Dark green (#2E7D32)
- Rounded recipe cards
- Large food images
- Consistent spacing
- Readable typography
- Search bar
- Category filter chips
- Bottom navigation
- Floating action button for adding recipes
- Heart icons for favorites
- Cooking time icons
- Responsive layouts

The application should look professional while keeping the source code understandable.

## 9. Suggested Project Structure

Create a main workspace called `myrecipe_cookbook`.

Organize it as follows:

```text
myrecipe_cookbook/
├── course_notes/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── package.json
│   ├── .env.example
│   ├── .gitignore
│   └── deployment configuration
├── database/
│   └── cookbook.sql
├── frontend/
│   ├── lib/
│   │   ├── main.dart
│   │   ├── models/
│   │   │   └── recipe.dart
│   │   ├── screens/
│   │   │   ├── home_screen.dart
│   │   │   ├── recipe_detail_screen.dart
│   │   │   ├── add_recipe_screen.dart
│   │   │   ├── edit_recipe_screen.dart
│   │   │   └── favorites_screen.dart
│   │   ├── services/
│   │   │   └── api_service.dart
│   │   └── widgets/
│   │       └── recipe_card.dart
│   └── pubspec.yaml
└── README.md
```

Adjust the structure if necessary to follow my CSC452 lecture notes more closely.

## 10. Current Development Environment

I am using Windows 11 and Visual Studio Code.

My last Flutter Doctor results showed:

- Flutter stable 3.50.1: Installed
- Windows 11: Working
- Chrome: Working
- Network resources: Working
- Connected devices: 3 available
- Android SDK 36: Required
- Android Build-Tools 28.0.3: Required
- Visual Studio C++ components: Missing, but not required because this is an Android application.
- Node.js: Not recognized in PowerShell.
- npm: Not recognized in PowerShell.
- Git: Not recognized in PowerShell.

These results may have changed. Check the current environment before installing or modifying anything.

Help me resolve missing tools and PATH problems before proceeding.

## 11. Development Roadmap

Complete the project in the following phases:

Phase 1: Environment Setup
- Check Flutter Doctor.
- Configure Android SDK.
- Install or configure Node.js, npm, and Git.
- Verify DBeaver.

Phase 2: Database
- Create TiDB Cloud database.
- Connect DBeaver.
- Create recipes table.
- Insert sample recipes.
- Verify SQL queries.

Phase 3: Backend
- Initialize Node.js project.
- Install dependencies.
- Configure database connection.
- Implement CRUD API.
- Implement favorite API.
- Test endpoints locally.

Phase 4: Deployment
- Create GitHub repository.
- Configure environment variables.
- Deploy Express.js to Vercel.
- Test deployed API.

Phase 5: Flutter Frontend
- Create Flutter project.
- Configure dependencies.
- Create recipe model.
- Create API service.
- Build home screen.
- Build recipe details screen.
- Build add and edit screens.
- Implement delete functionality.
- Implement favorites.

Phase 6: UI/UX and Creativity
- Improve colors and typography.
- Add recipe images.
- Add search and category filters.
- Add cooking time filters.
- Improve loading and error states.

Phase 7: Testing
- Test all CRUD operations.
- Test form validation.
- Test API connectivity.
- Test database persistence.
- Run flutter analyze.
- Fix errors.
- Verify the application on Android or Chrome.

Phase 8: Final Presentation
- Prepare project explanation.
- Explain system architecture.
- Explain database design.
- Explain CRUD operations.
- Explain HTTP methods.
- Explain Flutter widgets.
- Explain Vercel deployment.
- Prepare a demonstration script.
- Generate possible professor questions and simple answers.

## 12. Instructions for Working With Me

- Inspect the current workspace before creating files.
- Read the CSC452 lecture documents first if available.
- Do not generate the entire project at once.
- Work through one phase at a time.
- Provide exact terminal commands for Windows PowerShell.
- Explain where each file should be created.
- Create and edit project files directly in the workspace when possible.
- Explain important code in simple English.
- Add useful comments to the code.
- Do not overwrite existing working files unnecessarily.
- Do not assume installations, database connections, or deployments are successful.
- Run available tests and report actual results.
- Never invent test results or deployment URLs.
- Ask me to complete steps that require my personal accounts or credentials.
- Do not expose passwords or API secrets.
- Stop at the end of each phase and explain what has been completed, what remains, and how I can verify it.
- Make sure I understand the code well enough to answer my professor's questions.

Maintain a `PROJECT_CONTEXT.md` file containing the project requirements, technical decisions, current progress, completed features, known issues, and next steps. Update it after each phase so future Codex sessions can continue the project without losing context.

## Start Now

First, inspect my current workspace and development environment.

Check whether the eight CSC452 lecture documents are available. Review them before implementing the application.

Then begin Phase 1: Environment Setup.

Do not proceed to Phase 2 until the required development tools are verified.
## Phase 1 setup checkpoint

- Installed and verified five upstream JSM skill files under .agents/skills. Start future Codex sessions from this directory so they can discover the project skills.
- Reviewed the two linked Google Docs and inspected the eight local CSC452 lecture files. The local backend filename is CSC452_Backend_8.docx. Keep these originals local.
- Frontend course patterns include StatefulWidget, initState, HTTP and JSON, ListView.builder, navigation by record ID, validated forms, and CRUD. Use these patterns for recipe screens.
- Backend course patterns include TiDB Cloud via DBeaver, Express with mysql2/cors/dotenv, parameterized queries, and Vercel deployment. The project brief specifies async/await and recipe IDs in the route for update and delete.
- Verified Git, VS Code, Dart, and Android platform-tools. Found Android API 36 and command-line tools. Installed Build-Tools folders are 30.0.3, 35.0.0, and 37.0.0.
- Found Flutter under Downloads. The two Flutter directories in the existing user PATH do not contain flutter.bat.
- Found signed Node.js and DBeaver installers. Windows Installer returned 1601 during Node.js extraction in this session. Node.js, npm, and DBeaver still need verification.
- Finish Phase 1 by verifying Flutter Doctor, configuring the Android toolchain if it reports any missing components, and verifying Node.js, npm, and DBeaver before starting the database.

## Phase 2 database checkpoint

- Flutter 3.50.1 and Chrome were verified in the user's VS Code environment. Node.js 25.2.1 and npm 11.6.2 were verified there. The Android SDK path contains spaces, so Chrome is the initial test target.
- Connected DBeaver to TiDB Cloud and ran database/cookbook.sql. Verified cookbook_db.recipes contains 8 sample recipes and 0 favorites.
- Next phase: implement and test the Express recipe API with mysql2, TLS, and local environment variables. Keep database credentials in a private local .env file.

## Phase 3 API checkpoint

- Implemented the Express recipe API in backend/server.js and the TLS-enabled mysql2 connection in backend/db.js.
- Verified from the user's VS Code session that GET /recipes loads 8 sample recipes from TiDB. The live test created temporary recipe 30001, read it by ID, updated its cooking time to 15 minutes, set its favorite flag to 1, and deleted it. The final recipe count returned to 8.
- A first create attempt hit ECONNRESET. After restarting the local server, the user verified the original 8 recipes, retried the create request successfully, and completed the remaining checks.
- Local startup uses npm.cmd start from backend. Keep credentials in backend/.env. Deployed write routes are currently disabled pending access protection.
- Next phase: deploy and verify the Express API on Vercel.
