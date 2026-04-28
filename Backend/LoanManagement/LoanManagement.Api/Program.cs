using LoanManagement.Api.Middlewares;
using LoanManagement.Application;
using LoanManagement.Application.Interfaces;
using LoanManagement.Application.Mapper;
using LoanManagement.Infrastructure;
using LoanManagement.Api.Localization;
using Microsoft.Extensions.Localization;
using Mapster;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddInfrastructureDIContainer();
builder.Services.AddMemoryCache();
builder.Services.AddLocalization();
builder.Services.AddScoped<IStringLocalizer, HybridStringLocalizer>();

// Register Mapster
TypeAdapterConfig typeAdapterConfig = TypeAdapterConfig.GlobalSettings;
typeAdapterConfig.RegisterUserMappings();
typeAdapterConfig.RegisterLoanMappings();
typeAdapterConfig.RegisterPaymentMappings();

builder.Services.AddSingleton(typeAdapterConfig);

// Bind and validate Jwt options from configuration
builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection("Jwt"));
builder.Services.AddOptions<JwtOptions>()
	.Bind(builder.Configuration.GetSection("Jwt"))
	.ValidateDataAnnotations()
	.Validate(o => !string.IsNullOrWhiteSpace(o.Secret), "Secret must be set")
	.ValidateOnStart();

// Read JWT settings for authentication configuration
var jwtOptions = builder.Configuration.GetSection("Jwt").Get<JwtOptions>();

//Authentication
builder.Services.AddAuthentication(options =>
{
	options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
	options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
	options.TokenValidationParameters = new TokenValidationParameters
	{
		ValidateIssuer = true,
		ValidateAudience = true,
		ValidateIssuerSigningKey = true,
		ValidateLifetime = true,

		ValidIssuer = jwtOptions.Issuer,
		ValidAudience = jwtOptions.Audience,
		IssuerSigningKey = new SymmetricSecurityKey(
			Encoding.UTF8.GetBytes(jwtOptions.Secret)
		),
		ClockSkew = TimeSpan.Zero // optional but recommended
	};
});

builder.Services.AddDataProtection();

//Authorization
builder.Services.AddAuthorization();

builder.Services.AddControllers(options =>
{
    options.ModelBinderProviders.Insert(0, new EncryptedIdModelBinderProvider());
})
.AddDataAnnotationsLocalization(options => {
    options.DataAnnotationLocalizerProvider = (type, factory) => 
        builder.Services.BuildServiceProvider().GetRequiredService<IStringLocalizer>();
})
.AddJsonOptions(options =>
{
	var sp = builder.Services.BuildServiceProvider();
	var encryptionService = sp.GetRequiredService<IEncryptionService>();

	options.JsonSerializerOptions.Converters.Add(
		new EncryptedGuidJsonConverter(encryptionService));

	options.JsonSerializerOptions.Converters.Add(
		new EncryptedNullableGuidJsonConverter(encryptionService));
});

// Configure multipart body size limit (100 MB total)
builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 31457280; // 30 MB
});
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c => { c.SwaggerDoc("v1", new OpenApiInfo { Title = "LoanManagement API", Version = "v1" }); });

// Configure CORS
builder.Services.AddCors(options =>
{
	options.AddPolicy("AllowAngularFrontend",
		builder =>
		{
			builder.WithOrigins("http://localhost:4200")
				   .AllowAnyHeader()
				   .AllowAnyMethod();
		});
});

var app = builder.Build();

// Ensure upload directory exists at root (ContentRootPath)
var uploadFolder = Path.Combine(app.Environment.ContentRootPath, "documentuploads");
if (!Directory.Exists(uploadFolder))
    Directory.CreateDirectory(uploadFolder);

// Configure Request Localization
var localizationSection = builder.Configuration.GetSection("Localization");
var defaultCulture = localizationSection.GetValue<string>("DefaultCulture");
var supportedCultures = localizationSection.GetSection("SupportedCultures").Get<string[]>(); ;
var localizationOptions = new RequestLocalizationOptions()
	.SetDefaultCulture(defaultCulture!)
	.AddSupportedCultures(supportedCultures!)
	.AddSupportedUICultures(supportedCultures!);

// Ensure Accept-Language header is prioritized
localizationOptions.RequestCultureProviders.Clear();
localizationOptions.RequestCultureProviders.Add(new Microsoft.AspNetCore.Localization.AcceptLanguageHeaderRequestCultureProvider());

app.UseRequestLocalization(localizationOptions);

// Serve static files from root path (including documentuploads)
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(app.Environment.ContentRootPath),
    RequestPath = ""
});

app.UseMiddleware<GlobalExceptionMiddleware>();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
	app.MapOpenApi();
	app.UseSwagger();
	app.UseSwaggerUI();
}

app.UseCors("AllowAngularFrontend");

if (!app.Environment.IsDevelopment())
{
	app.UseHttpsRedirection();
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();

