# ✅ SOLUÇÃO FINAL - ATIVAR UTILIZADOR

## 🎯 O QUE FAZER AGORA

Você tem **3 scripts prontos** para usar:

---

## 📝 **SCRIPT 1: Ativar Utilizador Existente** ⭐ USE ESTE!

**Para ativar o utilizador que você criou:**

```powershell
cd C:\Users\JoaoPauloOliveiraTav\WebstormProjects\LEI-SEM5-PI-2025-26-3DF-02
.\AtivarUtilizador.ps1
```

Vai pedir o token → Cole o token → Enter → **ATIVO!**

---

## 📝 **SCRIPT 2: Teste Completo (criar + ativar + verificar)**

**Para testar tudo automaticamente:**

```powershell
cd C:\Users\JoaoPauloOliveiraTav\WebstormProjects\LEI-SEM5-PI-2025-26-3DF-02
.\TestActivation.ps1
```

Cria um utilizador novo, ativa automaticamente e verifica tudo.

---

## ⚡ **COMANDO RÁPIDO (sem script)**

**Copy/paste isto no PowerShell:**

```powershell
# Cole seu token aqui ↓
$token = "SEU_TOKEN_AQUI"

# Ativar
$body = @{token=$token} | ConvertTo-Json
$result = Invoke-RestMethod -Uri "http://localhost:5005/api/activate/direct" -Method Post -ContentType "application/json" -Body $body

# Mostrar resultado
Write-Host "`n✅ Ativo: $($result.user.isActive)" -ForegroundColor Green
Write-Host "📧 Email: $($result.user.email)"
```

---

## 📚 **DOCUMENTAÇÃO**

- **`Docs/COMO-ATIVAR-UTILIZADOR.md`** → Guia passo a passo completo
- **`Docs/GUIA-TESTE-ATIVACAO.md`** → Todas as opções de teste
- **`Docs/FIX-Ativacao-Usuario.md`** → Explicação técnica do problema

---

## 🔧 **ENDPOINTS CRIADOS**

| Endpoint | Descrição |
|----------|-----------|
| `POST /api/activate/direct` | Ativa utilizador direto (sem OAuth) |
| `GET /api/activate/check?token=xxx` | Verifica status do token |
| `GET /api/user/{externalId}` | Verifica utilizador na BD |

---

## 🎯 **FLUXO CORRETO**

```
1. Admin cria utilizador → IsActive = false
2. Sistema envia email com token
3. Admin executa .\AtivarUtilizador.ps1 com token
4. Backend marca IsActive = true
5. Utilizador pode fazer login ✅
```

---

## ✅ **ESTÁ PRONTO!**

Execute agora:

```powershell
cd C:\Users\JoaoPauloOliveiraTav\WebstormProjects\LEI-SEM5-PI-2025-26-3DF-02
.\AtivarUtilizador.ps1
```

**Cole o token do seu utilizador e ele vai ficar ativo na BD!** 🚀

