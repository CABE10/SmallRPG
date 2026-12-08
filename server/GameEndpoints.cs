namespace SmallRPG.Server;

public static class GameEndpoints
{
    public static void MapGame(this WebApplication app)
    {
        app.MapGet("/api/game/state", (IGameWorld world, CancellationToken cancellationToken) =>
            TypedResults.Ok(world.Snapshot()))
            .WithName("GetGameState")
            .WithSummary("Get the current game world")
            .WithDescription("Returns the positions of all connected players.");

        app.MapGet("/api/game/socket", async Task<IResult> (
            HttpContext context, GameSocketHub hub, CancellationToken cancellationToken) =>
        {
            if (!context.WebSockets.IsWebSocketRequest)
                return TypedResults.BadRequest(new { Error = "A WebSocket connection is required." });

            var origin = context.Request.Headers.Origin.ToString();
            if (origin != "http://localhost:5173" && origin != "http://127.0.0.1:5173")
                return TypedResults.StatusCode(StatusCodes.Status403Forbidden);

            using var socket = await context.WebSockets.AcceptWebSocketAsync();
            await hub.RunAsync(socket, cancellationToken);
            return TypedResults.Empty;
        })
            .WithName("ConnectGame")
            .WithSummary("Connect to the live game")
            .WithDescription("Sends a welcome message and state updates. Accepts direction messages.");
    }
}
