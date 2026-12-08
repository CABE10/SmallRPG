using SmallRPG.Server;

namespace SmallRPG.Server.Tests;

public class GameWorldTests
{
    [Theory]
    [InlineData("up", 320, 224)]
    [InlineData("down", 320, 256)]
    [InlineData("left", 304, 240)]
    [InlineData("right", 336, 240)]
    public void MoveChangesPositionInRequestedDirection(string direction, int x, int y)
    {
        var world = new GameWorld();
        var id = world.Join();

        Assert.True(world.TryMove(id, direction));
        Assert.Equal(new PlayerResponse(id, x, y, direction), Assert.Single(world.Snapshot().Players));
    }

    [Fact]
    public void MovementStaysWithinWorldBounds()
    {
        var world = new GameWorld();
        var id = world.Join();

        for (var i = 0; i < 100; i++)
        {
            world.TryMove(id, "up");
            world.TryMove(id, "left");
        }

        Assert.Equal(new PlayerResponse(id, 0, 0, "left"), Assert.Single(world.Snapshot().Players));
    }

    [Fact]
    public void InvalidMovementAndDeparturesDoNotChangeTheWorld()
    {
        var world = new GameWorld();
        var id = world.Join();

        Assert.False(world.TryMove(id, "diagonal"));
        Assert.Equal(new PlayerResponse(id, 320, 240, "down"), Assert.Single(world.Snapshot().Players));
        world.Leave(id);
        Assert.Empty(world.Snapshot().Players);
        Assert.False(world.TryMove(id, "right"));
    }

    [Fact]
    public void FacingChangesEvenWhenMovementIsBlockedAtTheEdge()
    {
        var world = new GameWorld();
        var id = world.Join();

        for (var i = 0; i < 100; i++)
            world.TryMove(id, "up");

        Assert.Equal(new PlayerResponse(id, 320, 0, "up"), Assert.Single(world.Snapshot().Players));
        world.TryMove(id, "left");
        Assert.Equal(new PlayerResponse(id, 304, 0, "left"), Assert.Single(world.Snapshot().Players));
    }
}
