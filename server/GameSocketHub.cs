using System.Collections.Concurrent;
using System.Net.WebSockets;
using System.Text.Json;

namespace SmallRPG.Server;

public sealed class GameSocketHub(IGameWorld world, ILogger<GameSocketHub> logger)
{
    private readonly ConcurrentDictionary<Guid, Client> _clients = new();
    private readonly SemaphoreSlim _broadcastGate = new(1, 1);
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task RunAsync(WebSocket socket, CancellationToken cancellationToken)
    {
        var id = world.Join();
        var client = new Client(socket);
        _clients[id] = client;

        try
        {
            var initial = world.Snapshot();
            await SendAsync(client, new GameWelcomeResponse("welcome", id, initial.Players, initial.Slime), cancellationToken);
            await BroadcastAsync(cancellationToken);

            var buffer = new byte[1024];
            while (socket.State == WebSocketState.Open && !cancellationToken.IsCancellationRequested)
            {
                var result = await socket.ReceiveAsync(buffer, cancellationToken);
                if (result.MessageType == WebSocketMessageType.Close)
                    break;
                if (result.MessageType != WebSocketMessageType.Text || !result.EndOfMessage)
                {
                    await socket.CloseAsync(WebSocketCloseStatus.InvalidPayloadData, "Invalid message", cancellationToken);
                    break;
                }

                MoveRequest? move;
                try
                {
                    move = JsonSerializer.Deserialize<MoveRequest>(buffer.AsSpan(0, result.Count), JsonOptions);
                }
                catch (JsonException)
                {
                    await socket.CloseAsync(WebSocketCloseStatus.InvalidPayloadData, "Invalid message", cancellationToken);
                    break;
                }

                if (move is null || !world.TryMove(id, move.Direction))
                {
                    await socket.CloseAsync(WebSocketCloseStatus.InvalidPayloadData, "Invalid direction", cancellationToken);
                    break;
                }

                await BroadcastAsync(cancellationToken);
            }
        }
        finally
        {
            _clients.TryRemove(id, out _);
            world.Leave(id);
            await BroadcastAsync(CancellationToken.None);
        }
    }

    public async Task BroadcastAsync(CancellationToken cancellationToken)
    {
        await _broadcastGate.WaitAsync(cancellationToken);
        try
        {
            var state = world.Snapshot();
            var message = new { Type = "state", state.Players, state.Slime };
            foreach (var client in _clients.Values)
            {
                try
                {
                    await SendAsync(client, message, cancellationToken);
                }
                catch (WebSocketException exception)
                {
                    logger.LogWarning(exception, "Unable to send game state to a disconnected client");
                }
            }
        }
        finally
        {
            _broadcastGate.Release();
        }
    }

    private static async Task SendAsync<T>(Client client, T message, CancellationToken cancellationToken)
    {
        var bytes = JsonSerializer.SerializeToUtf8Bytes(message, JsonOptions);
        await client.SendGate.WaitAsync(cancellationToken);
        try
        {
            if (client.Socket.State == WebSocketState.Open)
                await client.Socket.SendAsync(bytes, WebSocketMessageType.Text, true, cancellationToken);
        }
        finally
        {
            client.SendGate.Release();
        }
    }

    private sealed class Client(WebSocket socket)
    {
        public WebSocket Socket { get; } = socket;
        public SemaphoreSlim SendGate { get; } = new(1, 1);
    }
}
