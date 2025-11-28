# API-Demo.md

Title: Web API with ASP.NET Core — Controller-based API + Simple Frontend

Audience: Instructors and students learning ASP.NET Core Web API

Prerequisites
- .NET SDK installed (8.0+). The backend targets .NET 8, the frontend targets .NET 9 for static hosting.
- SQL Server LocalDB or SQL Server instance accessible.
- Visual Studio or VS Code + C# Dev Kit.

Learning goals
- Understand ASP.NET Core Web API structure: Program, Controllers, Models, DTOs, DbContext, EF Core Migrations.
- Implement CRUD endpoints with controllers.
- Use DTOs to protect models from over-posting.
- Enable CORS for browser-based clients.
- Consume the API from a simple static frontend (HTML + JS) hosted by an ASP.NET Core app.
- Explore Swagger for interactive API testing.

Solution overview
- Project `API-Demo` (backend, .NET 8)
  - `Program.cs`: configures services (controllers, Swagger, EF Core SQL Server, CORS) and middleware.
  - `Data/AppDbContext.cs`: EF Core `DbContext` with `DbSet<Student>`.
  - `Models/Student.cs`: entity model.
  - `Models/StudentCreateDto.cs`, `Models/StudentUpdateDto.cs`: data transfer objects.
  - `Controllers/StudentsController.cs`: CRUD endpoints for `Student`.
  - `Controllers/WeatherForecastController.cs`, `WeatherForecast.cs`: sample controller/model scaffolded by template.
  - `Data/Migrations/*`: EF Core migration files.
- Project `API-Demo-Frontend` (static site host, .NET 9)
  - `Program.cs`: serves static files from `wwwroot`.
  - `wwwroot/index.html`: Bootstrap UI to call API.
  - `wwwroot/main.js`: fetch-based client for CRUD calls.

Part 1 — Create and configure the Web API (reference: Tutorial: Create a controller-based web API with ASP.NET Core)
1) New project and dependencies
- Create an ASP.NET Core Web API project (controllers). Target `.NET 8`.
- Add EF Core SQL Server provider: `Microsoft.EntityFrameworkCore.SqlServer`.
- Add Swashbuckle if not already present: `Swashbuckle.AspNetCore`.

2) Program setup (`API-Demo/Program.cs`)
- Registers controllers and Swagger.
- Registers `AppDbContext` with SQL Server connection.
- Adds default CORS policy (AllowAnyOrigin/Header/Method) to support the frontend.
- Configures middleware pipeline: Swagger in Development, HTTPS redirection, `UseCors`, authorization, `MapControllers`.

Key points
- `AddDbContext<AppDbContext>` wires EF Core via DI.
- `UseCors()` activates the default CORS policy for all endpoints.
- Swagger provides `/swagger` UI in Development for testing.

3) Data model and DbContext
- `Models/Student.cs`
  - Properties: `Id`, `FirstName`, `LastName`, `Email`, `DateOfBirth`.
- `Data/AppDbContext.cs`
  - `public DbSet<Student> Students { get; set; }`
  - Constructor takes `DbContextOptions<AppDbContext>`.

4) DTOs
- `StudentCreateDto`: fields needed on create: `FirstName`, `LastName`, `Email`, `DateOfBirth`.
- `StudentUpdateDto`: fields allowed on update: `FirstName`, `LastName`.
Why DTOs?
- Prevent over-posting and restrict writable fields.
- Control what the client can set vs what the server manages.

5) Controller and endpoints (`Controllers/StudentsController.cs`)
- Decorators: `[ApiController]`, `[Route("api/[controller]")]` ? route base `api/students`.
- Dependencies: receives `AppDbContext` from DI.
- Endpoints:
  - `GET api/students` ? returns all students (200 OK with JSON).
  - `GET api/students/{id}` ? returns one student or 404 Not Found.
  - `POST api/students` ? creates a student from `StudentCreateDto`. Returns 201 Created with `Location` header via `CreatedAtAction`.
  - `PUT api/students/{id}` ? updates `FirstName` and `LastName` using `StudentUpdateDto`. Returns 204 No Content.
  - `DELETE api/students/{id}` ? removes the student. Returns 204 No Content.
Notes
- Uses EF Core async APIs (`FindAsync`, `SaveChangesAsync`).
- No tracking issues here due to direct `FindAsync` on primary key.
- Validation: `[ApiController]` automatically validates body binding and returns 400 if model state invalid (e.g., missing required fields), given nullable reference types and data annotations if added. You can add `[Required]` and other attributes to DTOs to enforce model validation.

6) Database creation with EF Core Migrations
- Connection string: configured in `appsettings.json` (ensure present — add if missing):
  - Example: `{ "ConnectionStrings": { "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=ApiDemoDb;Trusted_Connection=True;MultipleActiveResultSets=true" } }`
- Create migration and update database:
  - Package Manager Console (Visual Studio):
    - `Add-Migration InitialCreate -o Data/Migrations`
    - `Update-Database`
  - Or CLI:
    - `dotnet ef migrations add InitialCreate --project API-Demo --output-dir Data/Migrations`
    - `dotnet ef database update --project API-Demo`
- Verify the database created with table `Students`.

7) Test with Swagger
- Run `API-Demo`.
- Navigate to `/swagger` (e.g., `https://localhost:<port>/swagger`).
- Try `POST /api/students` with a sample body:
  ```json
  {
    "firstName": "Ada",
    "lastName": "Lovelace",
    "email": "ada@example.com",
    "dateOfBirth": "1815-12-10"
  }
  ```
- Then use `GET` endpoints to verify data.

Part 2 — Simple static frontend (`API-Demo-Frontend`)
1) Purpose
- Host a static HTML + JS page that calls the backend API.
- Demonstrate CORS and fetch-based CRUD operations.

2) App setup (`API-Demo-Frontend/Program.cs`)
- Minimal hosting serving static files:
  - `app.UseDefaultFiles();`
  - `app.UseStaticFiles();`
- Place `index.html` and `main.js` in `wwwroot`.

3) UI (`wwwroot/index.html`)
- Bootstrap cards for API operations:
  - Get all students
  - Get by id
  - Add student
  - Update student (first & last name)
  - Delete student
- Output pane shows JSON or text responses.

4) Client logic (`wwwroot/main.js`)
- `apiBase` points to backend students API:
  - `const apiBase = window.location.protocol + '//localhost:7267/api/students';`
  - Adjust port to match your backend HTTPS port (`launchSettings.json` or console output when running API). If using HTTP, change `window.location.protocol` or hardcode `http://localhost:<port>/api/students`.
- Fetch patterns:
  - `GET` list: `fetch(apiBase)`.
  - `GET` by id: `fetch(`${apiBase}/${id}`)`.
  - `POST` create: `fetch(apiBase, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(student) })`.
  - `PUT` update: `fetch(`${apiBase}/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(student) })`.
  - `DELETE` remove: `fetch(`${apiBase}/${id}`, { method: 'DELETE' })`.
- Basic success/error handling shows messages in the `Output` panel.

5) CORS
- Backend `Program.cs` adds default CORS policy allowing any origin, headers, and methods.
- `app.UseCors()` enables CORS for all endpoints.
- This allows the browser (frontend app on a different port) to call the API.

Part 3 — Step-by-step classroom walkthrough
Session 1: Scaffold and run the API
1) Create project (or open `API-Demo`).
2) Inspect `Program.cs` and discuss services vs middleware.
3) Explain `Controllers`, default routing, and Swagger.
4) Run the API, open `/swagger`, call `WeatherForecast` as warm-up.

Session 2: Model, DbContext, and migrations
1) Review `Student` model and `AppDbContext`.
2) Show connection string and EF Core provider.
3) Create migration and update database.
4) Verify database table with a SQL tool.

Session 3: Implement controller CRUD
1) Review `StudentsController` methods and HTTP verbs.
2) Discuss DTOs, over-posting protection, and 2xx/4xx codes.
3) Live test via Swagger: create, read, update, delete.
4) Show `CreatedAtAction` and location header semantics.

Session 4: Frontend integration
1) Run `API-Demo-Frontend` to serve static files.
2) Adjust `apiBase` port in `main.js` to match backend.
3) Use the UI to call each endpoint, observe responses.
4) Discuss CORS and why it’s required.

Session 5: Enhancements (optional exercises)
- Add data annotations to `Student` and DTOs (e.g., `[Required]`, `[EmailAddress]`, `[MaxLength]`) and observe automatic 400 responses.
- Add `GET api/students/search?name=...` with filtering via `Where` and `ToListAsync`.
- Implement pagination and sorting.
- Return DTOs from `GET` endpoints to avoid exposing domain model directly.
- Add `ProblemDetails` for standardized errors or use `Results.Problem`.
- Use `ILogger` in controller for diagnostics.
- Secure endpoints with authentication/authorization later.

Running the solution
Backend (API-Demo)
- Start the API project. Note the port printed by the console (e.g., `https://localhost:7267`).
- Ensure database is created via migrations.
- Open `/swagger` to interactively test.

Frontend (API-Demo-Frontend)
- Start the frontend project. It hosts `index.html` at its own port.
- Edit `wwwroot/main.js` `apiBase` to the backend URL if ports differ.

Common pitfalls
- Wrong connection string or server unreachable: EF Core throws at startup or on first DB access.
- Migrations not applied: `Students` table missing ? 500 on DB calls; run `Update-Database`.
- CORS not enabled: browser `CORS` errors in console; confirm `UseCors()` and policy configured.
- Port mismatch: 404 or network errors; verify `apiBase` URL in `main.js`.

Reference
- Microsoft Docs: Tutorial — Create a controller-based web API with ASP.NET Core (ASP.NET Core 8): https://learn.microsoft.com/en-us/aspnet/core/tutorials/first-web-api?view=aspnetcore-8.0&tabs=visual-studio

Appendix — Code snippets
Program (backend key parts)
```csharp
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});
var app = builder.Build();
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
app.UseHttpsRedirection();
app.UseCors();
app.UseAuthorization();
app.MapControllers();
app.Run();
```
StudentsController endpoints
```http
GET    /api/students
GET    /api/students/{id}
POST   /api/students
PUT    /api/students/{id}
DELETE /api/students/{id}
```
Frontend fetch examples
```javascript
fetch('https://localhost:7267/api/students')
  .then(r => r.json())
  .then(console.log);
```

Checklist for class
- Verify backend runs and Swagger is available.
- Verify DB exists and has `Students` table.
- Create at least one student via Swagger.
- Verify frontend can read and display students.
- Demonstrate update and delete from frontend.
- Discuss DTOs, CORS, and HTTP status codes.
