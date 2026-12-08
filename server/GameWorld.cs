namespace SmallRPG.Server;

/// <summary>A player, their position, and the direction they face.</summary>
public sealed record PlayerResponse(Guid Id, int X, int Y, string Facing);

/// <summary>The current positions of all connected players.</summary>
public sealed record GameStateResponse(IReadOnlyList<PlayerResponse> Players);

/// <summary>A request to move one step in a cardinal direction.</summary>
public sealed record MoveRequest
{
    public required string Direction { get; init; }
}

/// <summary>The player's identity and initial game state.</summary>
public sealed record GameWelcomeResponse(string Type, Guid PlayerId, IReadOnlyList<PlayerResponse> Players);

public interface IGameWorld
{
    Guid Join();
    void Leave(Guid id);
    bool TryMove(Guid id, string direction);
    GameStateResponse Snapshot();
}

public sealed class GameWorld : IGameWorld
{
    public const int Width = 640;
    public const int Height = 480;
    public const int Step = 16;

    private readonly Dictionary<Guid, PlayerResponse> _players = new();
    private readonly object _gate = new();

    public Guid Join()
    {
        lock (_gate)
        {
            var id = Guid.NewGuid();
            _players.Add(id, new PlayerResponse(id, Width / 2, Height / 2, "down"));
            return id;
        }
    }

    public void Leave(Guid id)
    {
        lock (_gate)
            _players.Remove(id);
    }

    public bool TryMove(Guid id, string direction)
    {
        var (dx, dy) = direction switch
        {
            "up" => (0, -Step),
            "down" => (0, Step),
            "left" => (-Step, 0),
            "right" => (Step, 0),
            _ => (0, 0)
        };
        if (dx == 0 && dy == 0)
            return false;

        lock (_gate)
        {
            if (!_players.TryGetValue(id, out var player))
                return false;

            _players[id] = player with
            {
                X = Math.Clamp(player.X + dx, 0, Width - Step),
                Y = Math.Clamp(player.Y + dy, 0, Height - Step),
                Facing = direction
            };
            return true;
        }
    }

    public GameStateResponse Snapshot()
    {
        lock (_gate)
            return new GameStateResponse(_players.Values.ToArray());
    }
}
