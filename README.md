<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://socialify.git.ci/countr/countr/image?description=1&font=Raleway&forks=1&logo=https%3A%2F%2Fcountr.xyz%2Flogo.svg&name=1&owner=1&stargazers=1&theme=Dark">
  <img alt="Image of the forum channel on Discord" src="https://socialify.git.ci/countr/countr/image?description=1&font=Raleway&forks=1&logo=https%3A%2F%2Fcountr.xyz%2Flogo.svg&name=1&owner=1&stargazers=1&theme=Light">
</picture>

# Countr

Countr is an advanced counting bot which can manage a counting channel in your guild. With a simple setup, your channel is ready.

Read more about Countr on our [website](https://countr.xyz).

## Setup for self hosting

Copy the `example.env` to `.env` and fill in the values. Below is a table with a description for each environment variable. We've excluded some variables that are not needed for private use.

| Variable     | Description                                                | Required    |
|:-------------|:-----------------------------------------------------------|:------------|
| `BOT_TOKEN`  | The token of the bot                                       | Yes         |
| `BOT_ID`     | The ID of the bot                                          | Recommended |
| `OWNER`      | The ID of the owner                                        | Recommended |
| `ADMINS`     | The IDs of the admins separated with a comma               | No          |
| `GUILD`      | The ID of your main guild                                  | Recommended |
| `IS_PREMIUM` | Whether the bot is premium or not (`true`/`false`)         | No          |
| `API_PORT`   | The port of the API (just put it to something like `9123`) | Yes         |

Once you're done filling the values, you can do `docker compose up -d`. You can stop it using `docker compose down` and view logs using `docker compose logs -f` or by going to the `logs` directory.

## Contributing and development

### Docker development

Set up `.env` as described above, then start the bot, manager, and MongoDB with Docker Compose Watch:

```sh
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build --watch
```

Keep this command running while developing. Changes to TypeScript source or `tsconfig.json` are synced into both application containers, which recompile and restart automatically. This restarts the applications rather than hot-reloading them. Changes to dependencies, pnpm configuration, or the Dockerfile rebuild the images. MongoDB data and logs use the same directories as the standard Compose setup.

This command uses the same Compose project as the standard setup and recreates its application containers for development. Press `Ctrl+C` to stop the watcher and containers. To view logs separately, run `docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f`. Restart the development containers after changing `.env`.

### Local development

You can set it up however you'd like, however we like to use [`nodemon`](https://nodemon.io/) to automatically restart our bot when changes are made. Doing local development in our way is a little complicated as you need three terminals open, as well as a mongo instance, but it should be fine.

You can set up a temporary mongo instance using Docker: `docker run --name countr-dev-db -d mongo:4 --ports 27000:27000` - keep in mind this won't store your data when you stop the container. You can start and stop this instance with `docker start/stop countr-dev-db`. Your`DATABASE_URI` will be `mongodb://localhost:27000/countr`.

You still need your envoironment variables set up and stuff though, however there are different environment variables for local development. There's more advanced environment variables than the ones listed below, you can see them all in the [`src/config.ts`](src/config.ts) file.

| Variable       | Description                                                | Required    |
|:---------------|:-----------------------------------------------------------|:------------|
| `BOT_TOKEN`    | The token of the bot                                       | Yes         |
| `DATABASE_URI` | The URI of the mongo instance                              | Yes         |
| `BOT_ID`       | The ID of the bot                                          | Recommended |
| `OWNER`        | The ID of the owner                                        | Recommended |
| `GUILD`        | The ID of your main guild                                  | Recommended |
| `ADMINS`       | The IDs of the admins separated with a comma               | No          |
| `API_PORT`     | The port of the API                                        | No          |
| `IS_PREMIUM`   | Whether the bot is premium or not (`true`/`false`)         | No          |

- Terminal 1: `npm run watch`
  - This will compile our TypeScript to JavaScript and will put it in the `build` folder.
- Terminal 2: `npm run start:manager`
  - This will start the manager. We don't use nodemon for this as we rarely edit the manager's code anyways. It will also bug out if we use nodemon on both instances.
- Terminal 3: `nodemon -d 0.1 --watch build`
  - This will start the bot, and will watch for any changes in the `build` folder.

Once your code is finished, make sure it's all linted. You can run `npm run lint:fix` to see any non-autofixable linting errors.

## Suggestions, bugs, feature requests

Want to contribute? Great, we love that! Please take your time on [opening a new issue](https://github.com/countr/countr/issues/new).

## Contributors

You can see all contributors and their GitHub-profiles [here](https://github.com/countr/countr/graphs/contributors).
