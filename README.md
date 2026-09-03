# Bibliotheque

Application full-stack de gestion de bibliotheque-café.

Backend Spring Boot expose une API REST securisee par JWT. Deux frontends consomment cette API : **Angular** (original) et **React** (nouveau, feature-based avec Tailwind CSS). La base de donnees est PostgreSQL et se lance dans Docker.

## Technologies

### Backend
- Java, Spring Boot 2.4.5
- Spring Web, Spring Security, Spring Data JPA
- Hibernate
- PostgreSQL 16 avec Docker Compose
- JWT / BCrypt
- Swagger / OpenAPI avec springdoc

### Frontend Angular (`bibliotheque-angular/`)
- Angular 14
- Bootstrap
- Angular CLI

### Frontend React (`bibliotheque-react/`)
- React 19 + TypeScript 6 + Vite 8
- Tailwind CSS 4
- React Router v7
- Axios
- Lucide React (icônes)
- Architecture feature-based

## Prerequis

Verifier les versions:

```bash
java -version
node -v
npm -v
docker -v
docker compose version
git --version
```

Le projet a ete verifie avec Java 21 apres mise a jour de Lombok.

## Arborescence

```text
bibliotheque/
├── docker-compose.yml
├── bibliotheque-backend/           # API Spring Boot
│   ├── pom.xml
│   ├── mvnw
│   └── src/main/
│       ├── java/com/ibizabroker/bibliotheque/
│       │   ├── BibliothequeApplication.java
│       │   ├── configuration/
│       │   ├── controller/
│       │   ├── dao/
│       │   ├── entity/
│       │   ├── exceptions/
│       │   ├── service/
│       │   └── util/
│       └── resources/application.properties
├── bibliotheque-angular/           # Frontend Angular (npm start)
│   ├── package.json
│   ├── angular.json
│   └── src/app/
│       ├── _auth/
│       ├── _model/
│       ├── _service/
│       └── composants Angular
└── bibliotheque-react/             # Frontend React (npm run dev)
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css               # Tailwind CSS
        ├── contexts/               # Auth, Theme, I18n, BackendStatus
        ├── locales/                # fr.ts, en.ts (fichiers de langue)
        ├── shared/
        │   ├── api/client.ts       # Client Axios
        │   ├── types/index.ts      # Types partagés
        │   └── components/         # Header, Footer, Layout, ProtectedRoute
        └── features/
            ├── auth/pages/         # Login, Logout, Forbidden
            ├── home/pages/         # Home
            ├── books/              # api/ + pages/
            ├── users/              # api/ + pages/
            ├── borrow/             # api/ + pages/
            └── reservations/       # api/ + pages/
```

## Configuration Base De Donnees

La base PostgreSQL est lancee par Docker Compose.

Fichier: `docker-compose.yml`

```yaml
services:
  postgres:
    image: postgres:16
    container_name: bibliotheque-postgres
    environment:
      POSTGRES_DB: bibliotheque
      POSTGRES_USER: bibliotheque
      POSTGRES_PASSWORD: bibliotheque
    ports:
      - "5432:5432"
```

Configuration Spring Boot:

```properties
spring.datasource.url=${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/bibliotheque}
spring.datasource.username=${SPRING_DATASOURCE_USERNAME:bibliotheque}
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:bibliotheque}
spring.jpa.hibernate.ddl-auto=update
```

## Demarrage

### 1. Demarrer PostgreSQL

Depuis la racine du projet:

```bash
cd ~/bibiotheque
sudo docker compose up -d
sudo docker compose ps
```

Tester la connexion:

```bash
psql -h localhost -p 5432 -U bibliotheque -d bibliotheque
```

Mot de passe: `bibliotheque`

Lister les tables:

```sql
\dt
```

Au tout premier lancement, il est normal que la base soit vide. Les tables sont creees par Hibernate quand le backend demarre.

### 2. Demarrer Le Backend

Si le port `8080` est occupe par un autre service, l'arreter avant:

```bash
sudo lsof -i :8080
```

Puis:

```bash
cd ~/bibiotheque/bibliotheque-backend
./mvnw spring-boot:run
```

Le backend doit afficher:

```text
Tomcat started on port(s): 8080
Started BibliothequeApplication
```

API backend: `http://localhost:8080`

### 3. Demarrer Le Frontend Angular

Dans un autre terminal:

```bash
cd ~/bibiotheque/bibliotheque-angular
npm install
npm start
```

Interface: `http://localhost:4200`

### 4. Demarrer Le Frontend React

Dans un autre terminal:

```bash
cd ~/bibiotheque/bibliotheque-react
npm install
npm run dev
```

Interface: `http://localhost:5173`

## Compte Admin De Test

Apres le premier demarrage du backend, Hibernate cree les tables.

Se connecter a PostgreSQL:

```bash
psql -h localhost -p 5432 -U bibliotheque -d bibliotheque
```

Creer ou reparer le compte admin:

```sql
INSERT INTO role (role_name)
SELECT 'Admin'
WHERE NOT EXISTS (
  SELECT 1 FROM role WHERE role_name = 'Admin'
);

INSERT INTO role (role_name)
SELECT 'User'
WHERE NOT EXISTS (
  SELECT 1 FROM role WHERE role_name = 'User'
);

INSERT INTO users (user_id, username, name, password)
VALUES (
  1,
  'admin',
  'Administrateur',
  '$2b$10$JpP/46Msff403U3TRcsLz.ydF3XiPl.750J3Jjx22//M0hyqlFFRa'
)
ON CONFLICT (user_id) DO UPDATE
SET username = EXCLUDED.username,
    name = EXCLUDED.name,
    password = EXCLUDED.password;

INSERT INTO user_role (user_id, role_id)
SELECT 1, role_id
FROM role
WHERE role_name = 'Admin'
ON CONFLICT DO NOTHING;
```

Identifiants:

```text
username: admin
password: Admin123
```

Verifier:

```sql
SELECT user_id, username, name FROM users;
SELECT * FROM role;
SELECT * FROM user_role;
```

## Swagger

Swagger est disponible quand le backend tourne.

- Interface Swagger: `http://localhost:8080/swagger-ui/index.html`
- Specification OpenAPI: `http://localhost:8080/v3/api-docs`

Authentification dans Swagger:

1. Ouvrir `POST /authenticate`.
2. Envoyer `{"username": "admin", "password": "Admin123"}`.
3. Copier la valeur `jwtToken`.
4. Cliquer sur `Authorize`.
5. Coller la valeur du token dans Swagger.
6. Tester les routes protegees.

## API Principales

### Authentification

`POST /authenticate`

```json
{
  "username": "admin",
  "password": "Admin123"
}
```

### Livres

Base: `/admin/books`

| Methode | URL | Acces | Description |
|---|---|---|---|
| GET | `/admin/books` | authentifie | Lister les livres |
| GET | `/admin/books/{id}` | Admin | Voir un livre |
| POST | `/admin/books` | Admin | Creer un livre |
| PUT | `/admin/books/{id}` | Admin | Modifier un livre |
| DELETE | `/admin/books/{id}` | Admin | Supprimer un livre |

### Utilisateurs

Base: `/admin/users`

| Methode | URL | Acces | Description |
|---|---|---|---|
| GET | `/admin/users` | Admin | Lister les utilisateurs |
| GET | `/admin/users/{id}` | Admin | Voir un utilisateur |
| POST | `/admin/users` | authentifie | Creer un utilisateur |
| PUT | `/admin/users/{id}` | Admin | Modifier un utilisateur |

### Emprunts

Base: `/borrow`

| Methode | URL | Description |
|---|---|---|
| GET | `/borrow` | Lister les emprunts |
| GET | `/borrow/user/{id}` | Emprunts d'un utilisateur |
| GET | `/borrow/book/{id}` | Historique d'un livre |
| POST | `/borrow` | Emprunter un livre |
| PUT | `/borrow` | Rendre un livre |

### Reservations

Base: `/reservations`

| Methode | URL | Description |
|---|---|---|
| POST | `/reservations` | Créer une reservation |
| GET | `/reservations` | Lister les reservations |
| GET | `/reservations/user/{id}` | Reservations d'un utilisateur |

Statuts: `EN_ATTENTE`, `DISPONIBLE`, `ANNULEE`, `EXPIREE`, `HONOREE`

## Tests Rapides

Compiler le backend:

```bash
cd ~/bibiotheque/bibliotheque-backend
./mvnw -DskipTests compile
```

Tester le login API:

```bash
curl -X POST http://localhost:8080/authenticate \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin123"}'
```

Compiler le frontend Angular:

```bash
cd ~/bibiotheque/bibliotheque-angular
npx ng build --configuration development
```

Compiler le frontend React:

```bash
cd ~/bibiotheque/bibliotheque-react
npm run build
```

## Problemes Frequents

### Port 5432 deja utilise

```bash
sudo lsof -i :5432
sudo systemctl stop postgresql
sudo docker compose up -d
```

### Port 8080 deja utilise

```bash
sudo lsof -i :8080
```

### `\dt` ne montre aucune table

Le backend n'a pas encore demarre avec succes. Lancer:

```bash
cd ~/bibiotheque/bibliotheque-backend
./mvnw spring-boot:run
```

### Swagger retourne 401

Faire d'abord `POST /authenticate`, copier `jwtToken`, puis utiliser le bouton `Authorize`.

### Login retourne `INVALID_CREDENTIALS`

Verifier que le hash en base correspond a `Admin123`:

```sql
UPDATE users
SET password = '$2b$10$JpP/46Msff403U3TRcsLz.ydF3XiPl.750J3Jjx22//M0hyqlFFRa'
WHERE username = 'admin';
```

## Git

Cycle recommande:

```bash
git switch -c feat/nom-feature
git status
git diff
git add .
git commit -m "feat: description du changement"
git push -u origin feat/nom-feature
```

Ne pas commiter:

- `node_modules/`
- `target/`
- `dist/`
