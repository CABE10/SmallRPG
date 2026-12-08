# SmallRPG

A browser RPG prototype with a C# game server and a TypeScript client.
The game opens directly to the world. Hold an arrow key or WASD to move continuously
in four directions. The 48 by 72 pixel sprite faces and walks in the direction
you move, has blonde hair and a purple backpack, and blinks briefly every 3 to 5 seconds. Open another tab to see
positions and facing synchronize.

A slime wanders around the world. Each separate touch costs a heart. After three
touches the character becomes a ghost that can still move in any direction.
Each hit briefly displays a red star over the affected character.

## Run locally

Requires .NET 9 and Node.js 20.19 or newer.

1. In one terminal run `dotnet run --project server/SmallRPG.Server.csproj --launch-profile http`.
2. In another terminal run `cd client`, `npm install`, then `npm run dev`.
3. Open http://127.0.0.1:5173.

The client proxies `/api` and WebSocket traffic to the server on
http://127.0.0.1:5080. To check the projects, run `dotnet test SmallRPG.sln`
and `npm test` from `client`.
