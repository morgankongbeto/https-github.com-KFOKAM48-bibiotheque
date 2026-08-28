# Bibliotheque

Application full-stack de gestion de bibliotheque.

Backend Spring Boot expose une API REST securisee par JWT. Frontend Angular consomme cette API. La base de donnees est PostgreSQL et se lance dans Docker.

## Technologies

- Java, Spring Boot 2.4.5
- Spring Web, Spring Security, Spring Data JPA
- Hibernate
- PostgreSQL 16 avec Docker Compose
- JWT
- BCrypt
- Swagger / OpenAPI avec springdoc
- Angular 14
- Bootstrap
- Maven Wrapper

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
├── bibliotheque-backend/
│   ├── pom.xml
│   ├── mvnw
│   └── src/main/
│       ├── java/com/ibizabroker/bibliotheque/
│       │   ├── BibliothequeApplication.java
│       │   ├── configuration/
│       │   │   ├── CorsConfiguration.java
│       │   │   ├── JwtAuthenticationEntryPoint.java
│       │   │   ├── JwtRequestFilter.java
│       │   │   ├── OpenApiConfiguration.java
│       │   │   └── WebSecurityConfiguration.java
│       │   ├── controller/
│       │   │   ├── AdminController.java
│       │   │   ├── BooksController.java
│       │   │   ├── BorrowController.java
│       │   │   └── JwtController.java
│       │   ├── dao/
│       │   │   ├── BooksRepository.java
│       │   │   ├── BorrowRepository.java
│       │   │   └── UsersRepository.java
│       │   ├── entity/
│       │   │   ├── Books.java
│       │   │   ├── Borrow.java
│       │   │   ├── JwtRequest.java
│       │   │   ├── JwtResponse.java
│       │   │   ├── Role.java
│       │   │   └── Users.java
│       │   ├── exceptions/
│       │   ├── service/
│       │   └── util/
│       └── resources/application.properties
└── bibliotheque-frontend/
    ├── package.json
    ├── angular.json
    └── src/app/
        ├── _auth/
        ├── _model/
        ├── _service/
        └── composants Angular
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

Mot de passe:

```text
bibliotheque
```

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

API backend:

```text
http://localhost:8080
```

### 3. Demarrer Le Frontend

Dans un autre terminal:

```bash
cd ~/bibiotheque/bibliotheque-frontend
npm install
npm start
```

Interface utilisateur:

```text
http://localhost:4200
```

Le frontend appelle le backend sur:

```text
http://localhost:8080
```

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

Interface Swagger:

```text
http://localhost:8080/swagger-ui/index.html
```

Specification OpenAPI:

```text
http://localhost:8080/v3/api-docs
```

Authentification dans Swagger:

1. Ouvrir `POST /authenticate`.
2. Envoyer:

```json
{
  "username": "admin",
  "password": "Admin123"
}
```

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

Exemple:

```json
{
  "bookName": "Le Petit Prince",
  "bookAuthor": "Antoine de Saint-Exupery",
  "bookGenre": "Conte",
  "noOfCopies": 5
}
```

### Utilisateurs

Base: `/admin/users`

| Methode | URL | Acces | Description |
|---|---|---|---|
| GET | `/admin/users` | Admin | Lister les utilisateurs |
| GET | `/admin/users/{id}` | Admin | Voir un utilisateur |
| POST | `/admin/users` | authentifie | Creer un utilisateur |
| PUT | `/admin/users/{id}` | Admin | Modifier un utilisateur |

Exemple:

```json
{
  "username": "marie",
  "name": "Marie Dupont",
  "password": "Motdepasse123",
  "role": [
    {
      "roleName": "User"
    }
  ]
}
```

### Emprunts

Base: `/borrow`

| Methode | URL | Description |
|---|---|---|
| GET | `/borrow` | Lister les emprunts |
| GET | `/borrow/user/{id}` | Emprunts d'un utilisateur |
| GET | `/borrow/book/{id}` | Historique d'un livre |
| POST | `/borrow` | Emprunter un livre |
| PUT | `/borrow` | Rendre un livre |

Exemple:

```json
{
  "bookId": 1,
  "userId": 1
}
```

## Parcours D'une Creation De Livre

1. L'utilisateur remplit le formulaire dans `create-book.component.html`.
2. `create-book.component.ts` appelle `booksService.createBook(this.book)`.
3. `books.service.ts` envoie un `POST http://localhost:8080/admin/books`.
4. `auth.interceptor.ts` ajoute `Authorization: Bearer <token>`.
5. `CorsConfiguration.java` autorise l'appel depuis Angular.
6. `JwtRequestFilter.java` lit et valide le token.
7. `WebSecurityConfiguration.java` applique les regles de securite.
8. `BooksController.java` recoit le JSON avec `@RequestBody`.
9. `BooksRepository.java` sauvegarde avec Spring Data JPA.
10. `Books.java` represente la table `books`.
11. Hibernate execute l'`INSERT` dans PostgreSQL.
12. Angular redirige vers la liste des livres.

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

Compiler le frontend en mode developpement:

```bash
cd ~/bibiotheque/bibliotheque-frontend
npx ng build --configuration development
```

## Problemes Frequents

### Port 5432 deja utilise

Verifier:

```bash
sudo lsof -i :5432
```

Si PostgreSQL local occupe le port:

```bash
sudo systemctl stop postgresql
sudo docker compose up -d
```

### Port 8080 deja utilise

Verifier:

```bash
sudo lsof -i :8080
```

Arreter le service qui occupe le port, par exemple:

```bash
sudo docker stop adminer_ui
```

### `\dt` ne montre aucune table

La base existe, mais le backend n'a pas encore demarre avec succes. Lancer:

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

### Build frontend production et Google Fonts

Le build production peut echouer si Angular tente de recuperer Google Fonts sans acces Internet. Pour verifier localement, utiliser:

```bash
npx ng build --configuration development
```

## Git

Cycle recommande:

```bash
git switch -c feat/documentation-projet
git status
git diff
git add README.md
git commit -m "docs: documenter le demarrage du projet"
git push -u origin feat/documentation-projet
```

Ne pas commiter:

- `node_modules/`
- `target/`
- `dist/`
