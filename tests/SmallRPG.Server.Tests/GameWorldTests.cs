using SmallRPG.Server;

namespace SmallRPG.Server.Tests;

public class GameWorldTests
{
    [Theory]
    [InlineData("up", 320, 232)]
    [InlineData("down", 320, 248)]
    [InlineData("left", 312, 240)]
    [InlineData("right", 328, 240)]
    public void MoveChangesPositionInRequestedDirection(string direction, int x, int y)
    {
        var world = new GameWorld();
        var id = world.Join();

        Assert.True(world.TryMove(id, direction));
        Assert.Equal(new PlayerResponse(id, x, y, direction, 3, false), Assert.Single(world.Snapshot().Players));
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

        var player = Assert.Single(world.Snapshot().Players);
        Assert.Equal((0, 0, "left"), (player.X, player.Y, player.Facing));
    }

    [Fact]
    public void InvalidMovementAndDeparturesDoNotChangeTheWorld()
    {
        var world = new GameWorld();
        var id = world.Join();

        Assert.False(world.TryMove(id, "diagonal"));
        Assert.Equal(new PlayerResponse(id, 320, 240, "down", 3, false), Assert.Single(world.Snapshot().Players));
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

        Assert.Equal(new PlayerResponse(id, 320, 0, "up", 3, false), Assert.Single(world.Snapshot().Players));
        world.TryMove(id, "left");
        Assert.Equal(new PlayerResponse(id, 312, 0, "left", 3, false), Assert.Single(world.Snapshot().Players));
    }

    [Fact]
    public void SeparateSlimeContactsRemoveThreeHeartsAndLeaveAMovableGhost()
    {
        var world = new GameWorld();
        var id = world.Join();
        Assert.Equal(new SlimeResponse(160, 120), world.Snapshot().Slime);

        for (var i = 0; i < 20; i++)
            world.TryMoveSlime("right");
        for (var i = 0; i < 15; i++)
            world.TryMoveSlime("down");
        Assert.Equal(2, Assert.Single(world.Snapshot().Players).Health);

        for (var contact = 1; contact <= 2; contact++)
        {
            for (var i = 0; i < 15; i++)
                world.TryMoveSlime("left");
            for (var i = 0; i < 15; i++)
                world.TryMoveSlime("right");
            var player = Assert.Single(world.Snapshot().Players);
            Assert.Equal(2 - contact, player.Health);
            Assert.Equal(contact == 2, player.IsGhost);
        }

        Assert.True(world.TryMove(id, "up"));
        Assert.Equal(new PlayerResponse(id, 320, 232, "up", 0, true), Assert.Single(world.Snapshot().Players));
        Assert.False(world.TryMoveSlime("diagonal"));
    }

    [Fact]
    public void PlayerCanTriggerAContactByMovingIntoTheSlime()
    {
        var world = new GameWorld();
        var id = world.Join();

        for (var i = 0; i < 15; i++)
            world.TryMove(id, "up");
        for (var i = 0; i < 20; i++)
            world.TryMove(id, "left");

        Assert.Equal(2, Assert.Single(world.Snapshot().Players).Health);
    }
}
