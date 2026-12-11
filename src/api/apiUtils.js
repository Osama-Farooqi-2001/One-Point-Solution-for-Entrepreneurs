/** Backend role strings stored in DB */
export const API_ROLE = {
  ADMIN: "admin",
  ENTREPRENEUR: "entrepreneure",
  MENTOR: "mentor",
  VENDOR: "vendor",
  MARKETING: "markerting",
  COURIER: "courior",
};

export function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  return data.items ?? data.results ?? data.$values ?? data.data ?? [];
}

/** True for isSuperAdmin = 1 / "1" / true (ASP.NET bit / bool). */
function isTruthyFlag(value) {
  return value === true || value === 1 || value === "1";
}

/**
 * Super Admin accounts must never appear in Manage Users or verification lists.
 */
export function isExcludedSuperAdminUser(user) {
  if (!user) return true;
  if (
    isTruthyFlag(user.isSuperAdmin) ||
    isTruthyFlag(user.IsSuperAdmin) ||
    isTruthyFlag(user.is_super_admin)
  ) {
    return true;
  }

  const names = [
    ...(Array.isArray(user.roles) ? user.roles : []),
    user.role,
    user.userName,
    user.username,
    user.roleName,
  ]
    .filter(Boolean)
    .map((r) => String(r).trim().toLowerCase().replace(/[\s_-]+/g, ""));

  return names.some(
    (r) =>
      r === "superadmin" ||
      r.includes("superadmin") ||
      r === "superuser"
  );
}

/** Map backend canonical roles to frontend display roles. */
export function normalizeApiRole(role) {
  const value = String(role ?? "").trim().toLowerCase();
  if (value === "entrepreneure") return "entrepreneur";
  if (value === "markerting") return "marketing";
  if (value === "courior") return "courier";
  return value;
}

/** Frontend label → API role for filters/broadcast */
export function roleToApiRole(role) {
  const value = String(role ?? "").trim().toLowerCase();
  const map = {
    entrepreneur: API_ROLE.ENTREPRENEUR,
    entrepreneure: API_ROLE.ENTREPRENEUR,
    admin: API_ROLE.ADMIN,
    mentor: API_ROLE.MENTOR,
    vendor: API_ROLE.VENDOR,
    marketing: API_ROLE.MARKETING,
    markerting: API_ROLE.MARKETING,
    courier: API_ROLE.COURIER,
    courior: API_ROLE.COURIER,
    user: API_ROLE.ENTREPRENEUR,
  };
  return map[value] ?? value;
}

export function mapAdminUser(dto = {}) {
  const userId = dto.userId ?? dto.id;
  const isRejected =
    dto.isRejected === true ||
    dto.IsRejected === true ||
    dto.isRejected === 1 ||
    String(dto.verificationStatus ?? "")
      .toLowerCase()
      .includes("reject");
  const verified =
    !isRejected &&
    (dto.isVerified === true ||
      dto.IsVerified === true ||
      String(dto.verificationStatus ?? "").toLowerCase() === "verified");
  const isActive =
    dto.isActive ??
    dto.active ??
    (dto.lockoutEnabled === true && dto.lockoutEnd ? false : true);

  const rawRoles = dto.roles ?? dto.roleNames ?? dto.Roles ?? null;
  let roles = [];
  if (Array.isArray(rawRoles)) {
    roles = rawRoles
      .map((r) =>
        normalizeApiRole(typeof r === "string" ? r : r?.name ?? r?.roleName ?? "")
      )
      .filter(Boolean);
  } else if (dto.role) {
    roles = [normalizeApiRole(dto.role)].filter(Boolean);
  }

  const firstName = dto.firstName ?? dto.FirstName ?? "";
  const middleName = dto.middleName ?? dto.MiddleName ?? "";
  const lastName = dto.lastName ?? dto.LastName ?? "";
  const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ").trim();

  const bio = String(
    dto.bio ?? dto.Bio ?? dto.about ?? dto.About ?? dto.tagline ?? dto.headline ?? ""
  ).trim();

  return {
    id: userId,
    userId,
    username: dto.userName ?? dto.username,
    displayName: dto.displayName ?? (fullName || dto.userName),
    firstName,
    middleName,
    lastName,
    email: dto.email,
    role: roles[0] || normalizeApiRole(dto.role) || dto.role || "",
    roles,
    bio,
    headline: dto.headline ?? dto.tagline ?? bio,
    tagline: dto.tagline ?? dto.headline ?? "",
    category: dto.category ?? dto.Category ?? null,
    domain: dto.domain ?? dto.Domain ?? null,
    cnic:
      dto.cnic ??
      dto.cnicNumber ??
      dto.Cnic ??
      dto.CNIC ??
      dto.nationalId ??
      dto.identityNumber ??
      null,
    isVerified: verified,
    isRejected,
    isActive: Boolean(isActive),
    isProfileComplete: dto.isProfileComplete,
    verificationStatus: dto.verificationStatus,
    rejectionReason:
      dto.rejectionReason ?? dto.rejectReason ?? dto.lastRejectionReason ?? null,
    profileImageUrl: dto.profileImageUrl ?? dto.avatarUrl,
    status: dto.verificationStatus ?? (verified ? "Verified" : isRejected ? "Rejected" : "Unverified"),
    isSuperAdmin:
      dto.isSuperAdmin === true ||
      dto.IsSuperAdmin === true ||
      dto.isSuperAdmin === 1 ||
      dto.IsSuperAdmin === 1 ||
      dto.isSuperAdmin === "1" ||
      dto.IsSuperAdmin === "1",
  };
}

export function mapVerificationItem(dto = {}) {
  const userId = dto.userId ?? dto.id;
  const isRejected =
    dto.isRejected === true ||
    dto.IsRejected === true ||
    dto.isRejected === 1 ||
    String(dto.verificationStatus ?? dto.status ?? "")
      .toLowerCase()
      .includes("reject");
  const isVerified =
    !isRejected &&
    (dto.isVerified === true ||
      dto.IsVerified === true ||
      dto.isVerified === 1 ||
      String(dto.verificationStatus ?? "").toLowerCase() === "verified");
  const isSuperAdmin =
    dto.isSuperAdmin === true ||
    dto.IsSuperAdmin === true ||
    dto.isSuperAdmin === 1 ||
    dto.IsSuperAdmin === 1 ||
    dto.isSuperAdmin === "1" ||
    dto.IsSuperAdmin === "1";

  return {
    ...dto,
    id: userId,
    userId,
    username: dto.userName ?? dto.username,
    displayName: dto.userName ?? dto.displayName,
    role: normalizeApiRole(dto.role) || dto.role,
    isVerified,
    isRejected,
    isSuperAdmin,
    rejectionReason:
      dto.rejectionReason ?? dto.rejectReason ?? dto.lastRejectionReason ?? null,
    status: dto.verificationStatus ?? dto.status,
    verificationStatus: dto.verificationStatus ?? dto.status,
  };
}

export function mapBooking(dto = {}) {
  const scheduled = dto.scheduledAt ? new Date(dto.scheduledAt) : null;
  const status = String(dto.status ?? "pending");
  return {
    ...dto,
    id: dto.id ?? dto.bookingId,
    mentorName:
      dto.mentorName ??
      dto.mentorUserName ??
      dto.mentorDisplayName ??
      dto.counterpartName,
    counterpartName: dto.counterpartName ?? dto.counterpartUserName,
    localDate: dto.localDate ?? null,
    localTime: dto.localTime ?? null,
    date:
      dto.localDate ||
      (scheduled
        ? scheduled.toLocaleDateString("en-PK", { timeZone: "Asia/Karachi" })
        : dto.date),
    time:
      dto.localTime ||
      (scheduled
        ? scheduled.toLocaleTimeString("en-PK", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: "Asia/Karachi",
          })
        : dto.time),
    status,
    orderId: dto.orderId ?? dto.OrderId ?? null,
    packageOrderId: dto.packageOrderId ?? dto.PackageOrderId ?? null,
    packageId: dto.packageId ?? dto.PackageId ?? null,
    packageTitle: dto.packageTitle ?? dto.PackageTitle ?? null,
    totalSessions: Number(dto.totalSessions ?? dto.TotalSessions ?? 0) || 0,
    sessionNumber: Number(dto.sessionNumber ?? dto.SessionNumber ?? 0) || 0,
    remainingSessions: Number(dto.remainingSessions ?? dto.RemainingSessions ?? 0) || 0,
    paymentStatus: dto.paymentStatus ?? dto.PaymentStatus ?? null,
    paymentMethod: dto.paymentMethod ?? dto.PaymentMethod ?? null,
    amount: dto.amount ?? dto.TotalAmount ?? null,
    canCancel:
      dto.canCancel === true ||
      (!/cancelled|canceled|completed|expired|rejected/i.test(status) &&
        scheduled &&
        scheduled.getTime() > Date.now()),
    canReschedule:
      typeof dto.canReschedule === "boolean"
        ? dto.canReschedule
        : /^(confirmed|pending)/i.test(status) &&
          scheduled &&
          scheduled.getTime() > Date.now(),
    meetingUrl: String(dto.meetingUrl ?? dto.MeetingUrl ?? "").trim() || null,
  };
}

export function mapProviderCard(dto = {}) {
  const role = normalizeApiRole(dto.role ?? dto.Role);
  const userId = dto.userId ?? dto.UserId ?? dto.id ?? dto.Id ?? null;
  const userName = dto.userName ?? dto.UserName ?? dto.username ?? "";
  const firstName = dto.firstName ?? dto.FirstName ?? "";
  const lastName = dto.lastName ?? dto.LastName ?? "";
  const displayName =
    (dto.displayName ??
      dto.DisplayName ??
      [firstName, lastName].filter(Boolean).join(" ").trim()) ||
    userName ||
    "Member";
  const isRejected =
    dto.isRejected === true ||
    dto.IsRejected === true ||
    String(dto.verificationStatus ?? dto.VerificationStatus ?? "")
      .toLowerCase()
      .includes("reject");
  const isVerified =
    !isRejected &&
    (dto.isVerified === true ||
      dto.IsVerified === true ||
      String(dto.verificationStatus ?? dto.VerificationStatus ?? "")
        .toLowerCase() === "verified");
  const servicesRaw =
    dto.services ?? dto.Services ?? dto.listings ?? dto.Listings ?? [];
  const packages = (Array.isArray(servicesRaw) ? servicesRaw : [])
    .map((p) => ({
      id: p.id ?? p.Id,
      title: p.title ?? p.Title ?? "Package",
      description: p.description ?? p.Description ?? "",
      price: Number(p.basePrice ?? p.BasePrice ?? p.price ?? p.Price ?? 0) || 0,
      priceUnit: p.priceUnit ?? p.PriceUnit ?? "package",
      sessions: Number(p.sessions ?? p.Sessions ?? p.deliveryDays ?? 0) || 0,
    }))
    .filter((p) => p.price > 0);

  return {
    id: userId,
    userId,
    username: userName,
    displayName,
    name: displayName,
    role,
    isVerified,
    isRejected,
    verificationStatus: dto.verificationStatus ?? dto.VerificationStatus,
    targetType: role,
    headline: dto.tagline ?? dto.Tagline ?? dto.category ?? dto.Category,
    tagline: dto.tagline ?? dto.Tagline,
    bio: dto.bio ?? dto.Bio ?? dto.about ?? dto.About ?? "",
    category: dto.category ?? dto.Category,
    domain: dto.domain ?? dto.Domain,
    rating: dto.averageRating ?? dto.AverageRating,
    averageRating: dto.averageRating ?? dto.AverageRating,
    reviewCount: dto.reviewCount ?? dto.ReviewCount,
    startingPrice: dto.minPrice ?? dto.MinPrice,
    minPrice: dto.minPrice ?? dto.MinPrice,
    hourlyRate: dto.minPrice ?? dto.MinPrice ?? dto.hourlyRate,
    price: dto.minPrice ?? dto.MinPrice,
    verified: isVerified,
    isBookmarked: dto.isBookmarked ?? dto.IsBookmarked,
    profileImageUrl: dto.profileImageUrl ?? dto.ProfileImageUrl,
    coverImageUrl: dto.coverImageUrl ?? dto.CoverImageUrl,
    city: dto.city ?? dto.City,
    country: dto.country ?? dto.Country,
    location:
      [dto.city ?? dto.City, dto.country ?? dto.Country].filter(Boolean).join(", ") ||
      "Karachi",
    matchReasons: dto.matchReasons ?? dto.MatchReasons ?? [],
    listings: dto.listings ?? dto.Listings ?? [],
    matchedListings: dto.matchedListings ?? dto.MatchedListings ?? [],
    services: packages,
    packages,
  };
}

/** Landing marketplace slider card shape */
export function mapProviderToMarketplaceCard(dto) {
  const card = mapProviderCard(dto);
  return {
    id: card.userId ?? card.id,
    userId: card.userId,
    company: card.displayName ?? card.username ?? "Vendor",
    category: card.category ?? "General",
    location: card.location ?? "Karachi",
    moq: dto.minOrderValue ? String(dto.minOrderValue) : card.minPrice ? `From PKR ${card.minPrice}` : "Contact",
    manager: card.username ?? "Vendor",
    description: card.bio ?? card.tagline ?? "",
    tags: card.matchReasons?.length ? card.matchReasons : [card.domain, card.category].filter(Boolean),
    isVerified: card.isVerified ?? dto.isVerified,
    profileImageUrl: card.profileImageUrl,
  };
}

/** Landing mentors slider card shape */
export function mapProviderToMentorCard(dto) {
  const card = mapProviderCard(dto);
  return {
    id: card.userId ?? card.id,
    userId: card.userId,
    name: card.displayName ?? card.username ?? "Mentor",
    role: card.headline ?? "Industry Mentor",
    company: dto.industriesServed ?? card.domain ?? "Upstart",
    experience: dto.sessionDurationMin ? `${dto.sessionDurationMin} min sessions` : "Verified",
    location: card.location ?? "Karachi",
    specialty: card.category ?? card.domain ?? "Advisory",
    bio: card.bio ?? "",
    tags: card.expertiseAreas ?? card.matchReasons ?? [card.category, card.domain].filter(Boolean),
    isVerified: card.isVerified ?? dto.isVerified,
    profileImageUrl: card.profileImageUrl,
  };
}

export function mapBookmarkItem(dto = {}) {
  const role = normalizeApiRole(dto.role);
  const verified =
    dto.isVerified === true ||
    String(dto.verificationStatus ?? "").toLowerCase() === "verified";
  return {
    id: dto.bookmarkId,
    bookmarkId: dto.bookmarkId,
    targetUserId: dto.userId,
    userId: dto.userId,
    targetType: role,
    role,
    displayName: dto.displayName,
    category: dto.category,
    domain: dto.domain,
    averageRating: dto.averageRating,
    minPrice: dto.minPrice,
    profileImageUrl: dto.profileImageUrl,
    tagline: dto.tagline,
    bookmarkedAt: dto.bookmarkedAt,
    isVerified: verified,
  };
}

export function mapProviderDetail(dto = {}) {
  const card = mapProviderCard(dto);
  const listings = (dto.listings ?? []).map(mapListingItem);

  return {
    ...card,
    bio: dto.about ?? dto.tagline,
    about: dto.about,
    verificationStatus: dto.verificationStatus,
    hourlyRate: dto.hourlyRate ?? dto.minPrice,
    expertiseAreas: dto.expertiseAreas,
    industriesServed: dto.industriesServed,
    languages: dto.languages,
    availabilityNotes: dto.availabilityNotes,
    linkedInUrl: dto.linkedInUrl,
    ntnNumber: dto.ntnNumber,
    minOrderValue: dto.minOrderValue,
    productTypes: dto.productTypes,
    deliveryAreas: dto.deliveryAreas,
    returnPolicy: dto.returnPolicy,
    websiteUrl: dto.websiteUrl,
    portfolioUrl: dto.portfolioUrl,
    startingPrice: dto.startingPrice ?? dto.minPrice,
    marketingChannels: dto.marketingChannels,
    campaignTypes: dto.campaignTypes,
    targetIndustries: dto.targetIndustries,
    baseDeliveryFee: dto.baseDeliveryFee,
    coverageCities: dto.coverageCities,
    coverageAreas: dto.coverageAreas,
    vehicleType: dto.vehicleType,
    maxWeightKg: dto.maxWeightKg,
    sameDayAvailable: dto.sameDayAvailable,
    sessionDurationMin: dto.sessionDurationMin,
    pricing: listings,
    services: listings,
    listings,
  };
}

export function mapListingItem(item = {}) {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    domain: item.domain,
    price: item.price,
    unit: item.priceUnit,
    priceUnit: item.priceUnit,
    deliveryDays: item.deliveryDays,
    sessionMinutes: item.sessionMinutes,
    estimatedHours: item.estimatedHours,
  };
}

/**
 * Combine Pakistan wall date (YYYY-MM-DD) + time into ISO UTC.
 * Business slots are Asia/Karachi (UTC+5, no DST).
 */
export function buildScheduledAt(dateStr, timeLabel) {
  if (!dateStr) return new Date().toISOString();
  const match = String(timeLabel).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  let hours = match ? parseInt(match[1], 10) : 9;
  const minutes = match ? parseInt(match[2], 10) : 0;
  const meridiem = match?.[3]?.toUpperCase();
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  const pad = (n) => String(n).padStart(2, "0");
  // Encode as offset datetime so browsers/Date parse as absolute PKT wall time.
  const isoLocal = `${dateStr}T${pad(hours)}:${pad(minutes)}:00+05:00`;
  const d = new Date(isoLocal);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  return d.toISOString();
}
