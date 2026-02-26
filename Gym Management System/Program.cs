using Gym_Management_System.Data;
using Gym_Management_System.Repositories;
using Gym_Management_System.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// ==========================================
// 1. CORS CONFIGURATION
// ==========================================
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowVite",
        policy => policy.WithOrigins("http://localhost:8080", "http://localhost:5173") // Added both common Vite ports
                        .AllowAnyHeader()
                        .AllowAnyMethod());
});

// ==========================================
// 2. SERVICES (DI Container)
// ==========================================
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // This makes sure your JSON looks like { "id": "...", "name": "..." } 
        // instead of { "Id": "...", "Name": "..." }
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;

        // This prevents the "Empty Response" crash if models reference each other
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    }); builder.Services.AddEndpointsApiExplorer();

// Standard Swagger Setup
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "Gym Management API", Version = "v1" });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Paste your JWT token only."
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// Database
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Repositories
builder.Services.AddScoped<IUserRepo, UserRepo>();
builder.Services.AddScoped<ITrainerRepo, TrainerRepo>();
builder.Services.AddScoped<IClientRepo, ClientRepo>();
builder.Services.AddScoped<IChatRoomRepo, ChatRoomRepo>();
builder.Services.AddScoped<IChatMessageRepo, ChatMessageRepo>();
builder.Services.AddScoped<IDietPlanRepo, DietPlanRepo>();
builder.Services.AddScoped<IDietMealRepo, DietMealRepo>();
builder.Services.AddScoped<IClientDietPlanRepo, ClientDietPlanRepo>();
builder.Services.AddScoped<ITrainerSubscriptionRepo, TrainerSubscriptionRepo>();
builder.Services.AddScoped<IPaymentRepo, PaymentRepo>();
builder.Services.AddScoped<INotificationRepo, NotificationRepo>();

// Services
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<IAuthenticationService, AuthenticationService>();
builder.Services.AddScoped<IChatService, ChatService>();
builder.Services.AddScoped<IClientService, ClientService>();
builder.Services.AddScoped<IDietPlanService, DietPlanService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<IPaymentService, PaymentService>();
builder.Services.AddScoped<ISubscriptionService, Gym_Management_System.Services.SubscriptionService>();
builder.Services.AddScoped<ITrainerService, TrainerService>();
builder.Services.AddScoped<IUserService, UserService>();


Stripe.StripeConfiguration.ApiKey = builder.Configuration["StripeSettings:SecretKey"];
// ==========================================
// 3. AUTHENTICATION CONFIG
// ==========================================
var jwtSettings = builder.Configuration.GetSection("JWT");
var key = jwtSettings["Key"];

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key!))
    };
});

// ==========================================
// 4. MIDDLEWARE PIPELINE (Order is Critical)
// ==========================================
var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 1. CORS MUST be at the top
app.UseCors("AllowVite");
app.UseStaticFiles();

app.UseHttpsRedirection();

// 2. Authentication BEFORE Authorization
app.UseAuthentication();
app.UseAuthorization();

// 3. Map Controllers LAST
app.MapControllers();

app.Run();