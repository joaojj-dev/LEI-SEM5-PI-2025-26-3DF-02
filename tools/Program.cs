using Microsoft.Data.Sqlite;
using System;

var dbPath = args.Length > 0 ? args[0] : "WebApi/AbsanteeDB.sqlite";
if (!System.IO.File.Exists(dbPath))
{
    Console.Error.WriteLine($"Database file not found: {dbPath}");
    return 1;
}

using var connection = new SqliteConnection($"Data Source={dbPath}");
connection.Open();

Console.WriteLine("Users (last 10):");
var cmd = connection.CreateCommand();
cmd.CommandText = "SELECT Id, Email, ExternalId, IsActive FROM Users ORDER BY Id DESC LIMIT 10;";
using var reader = cmd.ExecuteReader();
while (reader.Read())
{
    Console.WriteLine($"Id={reader.GetInt64(0)} | Email={reader.GetString(1)} | ExternalId={reader.GetString(2)} | IsActive={reader.GetInt32(3)}");
}

Console.WriteLine();
Console.WriteLine("ActivationTokens (last 10):");
cmd = connection.CreateCommand();
cmd.CommandText = "SELECT Id, Token, UserId, UserExternalId, ExpiresAt, IsConsumed FROM ActivationTokens ORDER BY Id DESC LIMIT 10;";
using var reader2 = cmd.ExecuteReader();
while (reader2.Read())
{
    var expiresAt = reader2.IsDBNull(4) ? "NULL" : reader2.GetString(4);
    Console.WriteLine($"Id={reader2.GetInt64(0)} | Token={reader2.GetString(1)} | UserId={reader2.GetInt64(2)} | UserExternalId={reader2.GetString(3)} | ExpiresAt={expiresAt} | IsConsumed={reader2.GetInt32(5)}");
}

return 0;
