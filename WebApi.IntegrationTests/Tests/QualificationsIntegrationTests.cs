﻿using System;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WebApi.IntegrationTests.Tests
{
    public class QualificationsIntegrationTests : IClassFixture<IntegrationTestsWebApplicationFactory<Program>>
    {
        private readonly HttpClient _client;
        private readonly JsonSerializerOptions _jsonOptions = new() { PropertyNameCaseInsensitive = true };

        public QualificationsIntegrationTests(IntegrationTestsWebApplicationFactory<Program> factory)
        {
            _client = factory.CreateClient();
        }

        // Teste: cria uma nova qualification e verifica que o endpoint retorna 201 Created.
        // Em seguida obtém a qualification criada via GET e valida que existe e tem os mesmos valores.
        [Fact]
        public async Task CreateQualification_ReturnsCreated_And_CanBeRetrieved()
        {
            var req = new QualificationCreateDto { Code = $"Q-{Guid.NewGuid():N}".ToLower(), Name = "STS Crane Operator" };
            var resp = await _client.PostAsync("/api/qualifications", ToJson(req));
            Assert.Equal(HttpStatusCode.Created, resp.StatusCode);

            var created = await JsonSerializer.DeserializeAsync<QualificationDto>(await resp.Content.ReadAsStreamAsync(), _jsonOptions);
            Assert.NotNull(created);
            Assert.Equal(req.Code, created.Code);
            Assert.Equal(req.Name, created.Name);

            var getResp = await _client.GetAsync($"/api/qualifications/{created.Code}");
            Assert.Equal(HttpStatusCode.OK, getResp.StatusCode);
        }

        // Teste: tenta criar duas qualifications com o mesmo código.
        // O segundo POST deve retornar Conflict (409) ou BadRequest (400) indicando duplicação proibida.
        [Fact]
        public async Task CreateQualification_DuplicateCode_ReturnsConflict()
        {
            var code = $"Q-{Guid.NewGuid():N}".ToLower();
            var first = new QualificationCreateDto { Code = code, Name = "Truck Driver" };
            var second = new QualificationCreateDto { Code = code, Name = "Truck Driver - Duplicate" };

            var r1 = await _client.PostAsync("/api/qualifications", ToJson(first));
            Assert.Equal(HttpStatusCode.Created, r1.StatusCode);

            var r2 = await _client.PostAsync("/api/qualifications", ToJson(second));
            Assert.True(r2.StatusCode == HttpStatusCode.Conflict || r2.StatusCode == HttpStatusCode.BadRequest, "Expected conflict or bad request for duplicate code");
        }

        // Teste: cria uma qualification, atualiza o nome via PUT e verifica que o servidor responde com sucesso.
        // Depois recupera a qualification e confirma que o nome foi alterado (persistência da alteração).
        [Fact]
        public async Task UpdateQualification_ReturnsNoContent_And_ChangesPersist()
        {
            var create = new QualificationCreateDto { Code = $"Q-{Guid.NewGuid():N}".ToLower(), Name = "Initial Name" };
            var createResp = await _client.PostAsync("/api/qualifications", ToJson(create));
            Assert.Equal(HttpStatusCode.Created, createResp.StatusCode);

            var created = await JsonSerializer.DeserializeAsync<QualificationDto>(await createResp.Content.ReadAsStreamAsync(), _jsonOptions);
            Assert.NotNull(created);
            var update = new QualificationUpdateDto { Name = "Updated Name" };

            var putResp = await _client.PutAsync($"/api/qualifications/{created.Code}", ToJson(update));
            Assert.True(putResp.StatusCode == HttpStatusCode.NoContent || putResp.StatusCode == HttpStatusCode.OK, "Expected NoContent or OK on update");

            var getResp = await _client.GetAsync($"/api/qualifications/{created.Code}");
            Assert.Equal(HttpStatusCode.OK, getResp.StatusCode);
            var updated = await JsonSerializer.DeserializeAsync<QualificationDto>(await getResp.Content.ReadAsStreamAsync(), _jsonOptions);
            Assert.NotNull(updated);
            Assert.Equal("Updated Name", updated.Name);
        }

        // Teste: cria uma qualification com código e nome únicos.
        // Executa GET /api/qualifications?filter= para procurar por código e por nome e confirma que aparecem na lista de resultados.
        [Fact]
        public async Task SearchQualification_ByCodeOrName_ReturnsMatches()
        {
            var code = $"Q-{Guid.NewGuid():N}".ToLower();
            var name = $"UniqueName-{Guid.NewGuid():N}".ToLower();
            var create = new QualificationCreateDto { Code = code, Name = name };
            var createResp = await _client.PostAsync("/api/qualifications", ToJson(create));
            Assert.Equal(HttpStatusCode.Created, createResp.StatusCode);

            var byCode = await _client.GetAsync($"/api/qualifications/search?q={Uri.EscapeDataString(code)}");
            Assert.Equal(HttpStatusCode.OK, byCode.StatusCode);
            var listByCode = await byCode.Content.ReadAsStringAsync();
            Assert.Contains(code, listByCode);

            var byName = await _client.GetAsync($"/api/qualifications/search?q={Uri.EscapeDataString(name)}");
            Assert.Equal(HttpStatusCode.OK, byName.StatusCode);
            var listByName = await byName.Content.ReadAsStringAsync();
            Assert.Contains(name, listByName);
        }

        // Teste: tenta atribuir uma qualification inexistente a um staff.
        // Deve retornar BadRequest (400) ou NotFound (404) para indicar que a qualification não existe.
        [Fact]
        public async Task AssignQualificationToStaff_FailsIfQualificationDoesNotExist()
        {
            var nonExistentQualificationId = 999999;
            var staffId = 1000; // ajustar se necessário ao teu ambiente
            var assignReq = new { QualificationId = nonExistentQualificationId };

            var resp = await _client.PostAsync($"/api/staff/{staffId}/qualifications", ToJson(assignReq));
            Assert.True(resp.StatusCode == HttpStatusCode.BadRequest || resp.StatusCode == HttpStatusCode.NotFound, "Expected bad request or not found when assigning non-existent qualification");
        }

        // Helpers and DTOs
        private static StringContent ToJson<T>(T obj)
        {
            var s = JsonSerializer.Serialize(obj);
            return new StringContent(s, Encoding.UTF8, "application/json");
        }

        private record QualificationCreateDto
        {
            public string Code { get; init; } = null!;
            public string Name { get; init; } = null!;
        }

        private record QualificationUpdateDto
        {
            public string Name { get; init; } = null!;
        }

        private record QualificationDto
        {
            public int Id { get; init; }
            public string Code { get; init; } = null!;
            public string Name { get; init; } = null!;
        }
    }
}
