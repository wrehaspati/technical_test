## Getting Started

- Node.js 18 or later
- npm
- A configured database

### Installation

1. Clone the repository and enter the backend directory:

    ```bash
    cd backend
    ```

2. Install dependencies:

    ```bash
    npm install
    ```

3. Create a `.env` file in the backend directory and add your environment variables:

    ```env
    PORT=3000
    DATABASE_URL=your_database_connection_string
    ```

4. Start the development server:

   ```bash
   npm run dev
   ```

The API should be available at `http://localhost:3000`.

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
npm start
```
