namespace SmallRPG.Server;

/// <summary>A player, their position, health, and ghost state.</summary>
public sealed record PlayerResponse(Guid Id, int X, int Y, string Facing, int Health, bool IsGhost);

/// <summary>The current position of the roaming slime.</summary>
public sealed record SlimeResponse(int X, int Y);

/// <summary>The current positions and health of all connected players and the slime.</summary>
public sealed record GameStateResponse(IReadOnlyList<PlayerResponse> Players, SlimeResponse Slime);

/// <summary>A request to move one step in a cardinal direction.</summary>
public sealed record MoveRequest
{
    public required string Direction { get; init; }
}

/// <summary>The player's identity and initial game state.</summary>
public sealed record GameWelcomeResponse(string Type, Guid PlayerId, IReadOnlyList<PlayerResponse> Players, SlimeResponse Slime);

public interface IGameWorld
{
    Guid Join();
    void Leave(Guid id);
    bool TryMove(Guid id, string direction);
    bool TryMoveSlime(string direction);
    GameStateResponse Snapshot();
}

public sealed class GameWorld : IGameWorld
{
    public const int Width = 640;
    public const int Height = 480;
    public const int Step = 8;
    public const int TileSize = 16;
    public const int CharacterWidth = 48;
    public const int CharacterHeight = 72;
    public const int SlimeWidth = 36;
    public const int SlimeHeight = 54;

    private readonly Dictionary<Guid, PlayerResponse> _players = new();
    private readonly HashSet<Guid> _touchingSlime = new();
    private readonly object _gate = new();
    private SlimeResponse _slime = new(160, 120);

    public Guid Join()
    {
        lock (_gate)
        {
            var id = Guid.NewGuid();
            _players.Add(id, new PlayerResponse(id, Width / 2, Height / 2, "down", 3, false));
            return id;
        }
    }

    public void Leave(Guid id)
    {
        lock (_gate)
        {
            _players.Remove(id);
            _touchingSlime.Remove(id);
        }
    }

    public bool TryMove(Guid id, string direction)
    {
        var (dx, dy) = DirectionDelta(direction);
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
            UpdateContacts();
            return true;
        }
    }

    public bool TryMoveSlime(string direction)
    {
        var (dx, dy) = DirectionDelta(direction);
        if (dx == 0 && dy == 0)
            return false;

        lock (_gate)
        {
            _slime = _slime with
            {
                X = Math.Clamp(_slime.X + dx, 0, Width - Step),
                Y = Math.Clamp(_slime.Y + dy, 0, Height - Step)
            };
            UpdateContacts();
            return true;
        }
    }

    public GameStateResponse Snapshot()
    {
        lock (_gate)
            return new GameStateResponse(_players.Values.ToArray(), _slime);
    }

    private static (int X, int Y) DirectionDelta(string direction) => direction switch
    {
        "up" => (0, -Step),
        "down" => (0, Step),
        "left" => (-Step, 0),
        "right" => (Step, 0),
        _ => (0, 0)
    };

    private void UpdateContacts()
    {
        var slimeLeft = _slime.X - (SlimeWidth - TileSize) / 2;
        var slimeBottom = _slime.Y + (CharacterWidth + TileSize) / 2;
        foreach (var id in _players.Keys.ToArray())
        {
            var player = _players[id];
            if (player.IsGhost)
                continue;

            var playerLeft = player.X - (CharacterWidth - TileSize) / 2;
            var playerBottom = player.Y + (CharacterWidth + TileSize) / 2;
            var overlaps = playerLeft < slimeLeft + SlimeWidth &&
                           playerLeft + CharacterWidth > slimeLeft &&
                           playerBottom - CharacterHeight < slimeBottom &&
                           playerBottom > slimeBottom - SlimeHeight;
            if (!overlaps)
                _touchingSlime.Remove(id);
            else if (_touchingSlime.Add(id))
                _players[id] = player with { Health = player.Health - 1, IsGhost = player.Health == 1 };
        }
    }
}
