FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["EmployeeOnboarding.API.csproj", "./"]
RUN dotnet restore "EmployeeOnboarding.API.csproj"
COPY . .
RUN dotnet publish "EmployeeOnboarding.API.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "EmployeeOnboarding.API.dll"]
