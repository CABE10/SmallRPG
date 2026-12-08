namespace SmallRPG.Server;

public sealed class SlimeMovementService(IGameWorld world, GameSocketHub hub) : BackgroundService
{
    private static readonly string[] Directions = ["up", "down", "left", "right"];

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(250));
        var direction = Directions[0];
        var stepsRemaining = 0;

        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            if (stepsRemaining == 0)
            {
                direction = Directions[Random.Shared.Next(Directions.Length)];
                stepsRemaining = Random.Shared.Next(3, 8);
            }

            world.TryMoveSlime(direction);
            stepsRemaining--;
            await hub.BroadcastAsync(stoppingToken);
        }
    }
}
