namespace DataModel.Repository;

using System;
using Microsoft.EntityFrameworkCore;
using DataModel.Model;
using Domain.Model;
using Domain.IRepository;

/// <summary>
/// Repository implementation for User entity.
/// </summary>
public class UserRepository : IUserRepository
{
    private readonly AbsanteeContext _context;

    public UserRepository(AbsanteeContext context)
    {
        _context = context ?? throw new ArgumentNullException(nameof(context));
    }

    public async Task<User?> GetByExternalIdAsync(string externalId)
    {
        try
        {
            var userDataModel = await _context.Set<UserDataModel>()
                .FirstOrDefaultAsync(u => u.ExternalId == externalId);

            return userDataModel?.ToDomain();
        }
        catch
        {
            throw;
        }
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        try
        {
            var userDataModel = await _context.Set<UserDataModel>()
                .FirstOrDefaultAsync(u => u.Email == email);

            return userDataModel?.ToDomain();
        }
        catch
        {
            throw;
        }
    }

    public async Task<User?> GetByIdAsync(long id)
    {
        try
        {
            var userDataModel = await _context.Set<UserDataModel>()
                .FirstOrDefaultAsync(u => u.Id == id);

            return userDataModel?.ToDomain();
        }
        catch
        {
            throw;
        }
    }

    public async Task<User> AddAsync(User user)
    {
        try
        {
            var userDataModel = new UserDataModel(user);
            var entry = await _context.Set<UserDataModel>().AddAsync(userDataModel);
            await _context.SaveChangesAsync();

            return entry.Entity.ToDomain();
        }
        catch
        {
            throw;
        }
    }

    public async Task<User> UpdateAsync(User user)
    {
        try
        {
            var existingUserDataModel = await _context.Set<UserDataModel>()
                .FirstOrDefaultAsync(u => u.Id == user.Id);

            if (existingUserDataModel == null)
            {
                throw new InvalidOperationException($"User with ID {user.Id} not found");
            }

            // Update properties
            existingUserDataModel.Email = user.Email;
            existingUserDataModel.Name = user.Name;
            existingUserDataModel.Role = user.Role.ToString();
            existingUserDataModel.IsActive = user.IsActive;
            existingUserDataModel.UpdatedAt = user.UpdatedAt;

            _context.Set<UserDataModel>().Update(existingUserDataModel);
            await _context.SaveChangesAsync();

            return existingUserDataModel.ToDomain();
        }
        catch
        {
            throw;
        }
    }

    public async Task<IEnumerable<User>> GetAllAsync()
    {
        try
        {
            var userDataModels = await _context.Set<UserDataModel>().ToListAsync();
            return userDataModels.Select(u => u.ToDomain());
        }
        catch
        {
            throw;
        }
    }

    public async Task<bool> ExistsByExternalIdAsync(string externalId)
    {
        try
        {
            return await _context.Set<UserDataModel>()
                .AnyAsync(u => u.ExternalId == externalId);
        }
        catch
        {
            throw;
        }
    }

    public async Task DeleteByExternalIdAsync(string externalId)
    {
        try
        {
            var userDataModel = await _context.Set<UserDataModel>()
                .FirstOrDefaultAsync(u => u.ExternalId == externalId);

            if (userDataModel == null)
            {
                throw new InvalidOperationException($"User with ExternalId {externalId} not found");
            }

            _context.Set<UserDataModel>().Remove(userDataModel);
            await _context.SaveChangesAsync();
        }
        catch
        {
            throw;
        }
    }
}
