using SmallRPG.Server;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IGameWorld, GameWorld>();
builder.Services.AddSingleton<GameSocketHub>();
builder.Services.AddHostedService<SlimeMovementService>();
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

var app = builder.Build();
app.UseExceptionHandler();
app.UseWebSockets();
app.MapGame();
if (app.Environment.IsDevelopment())
    app.MapOpenApi();
app.Run();
