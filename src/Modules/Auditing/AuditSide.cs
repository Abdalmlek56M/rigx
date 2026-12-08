using HardwareStore.Common.Domain;

namespace HardwareStore.Modules.Auditing;

/// <summary>Whose work a view of the logs shows: the store team's (staff accounts) or the store's own (customers, guests and background jobs).</summary>
public enum AuditSide
{
    Team,
    Store
}

/// <summary>A side of the logs and the staff accounts that draw its line (Identity knows them; Host passes them in).</summary>
public sealed record AuditSideFilter(AuditSide Side, Guid[] StaffIds)
{
    /// <summary>"team" or "store" from a query string; null when none is asked for, 400 for anything else.</summary>
    public static AuditSide? Parse(string? side) => side switch
    {
        null or "" => null,
        "team" => AuditSide.Team,
        "store" => AuditSide.Store,
        _ => throw new AuditException(400, "The side must be team or store.")
    };

    /// <summary>Business changes on this side: the team's are made by a staff account; everything else (customers, guests, jobs) is the store's.</summary>
    public IQueryable<AuditEntry> Apply(IQueryable<AuditEntry> rows)
    {
        var staff = StaffIds;
        return Side == AuditSide.Team
            ? rows.Where(entry => entry.ActorUserId != null && staff.Contains(entry.ActorUserId.Value))
            : rows.Where(entry => entry.ActorUserId == null || !staff.Contains(entry.ActorUserId.Value));
    }

    /// <summary>Sign-in and security events on this side: the team's are made by or about a staff account (a staff sign-in, a role change, a customer suspended by staff).</summary>
    public IQueryable<SecurityAuditEvent> Apply(IQueryable<SecurityAuditEvent> rows)
    {
        var staff = StaffIds;
        return Side == AuditSide.Team
            ? rows.Where(entry => (entry.ActorUserAccountId != null && staff.Contains(entry.ActorUserAccountId.Value))
                || (entry.SubjectUserAccountId != null && staff.Contains(entry.SubjectUserAccountId.Value)))
            : rows.Where(entry => (entry.ActorUserAccountId == null || !staff.Contains(entry.ActorUserAccountId.Value))
                && (entry.SubjectUserAccountId == null || !staff.Contains(entry.SubjectUserAccountId.Value)));
    }
}
