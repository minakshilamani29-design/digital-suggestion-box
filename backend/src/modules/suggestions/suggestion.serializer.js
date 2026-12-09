function serializeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    role: user.role ?? undefined,
  };
}

/**
 * One shared serializer for suggestion responses.
 * Hides the author identity when isAnonymous is true (unless includeAuthor is forced false).
 */
export function serializeSuggestion(suggestion, { includeAuthor = true, viewerRole = null } = {}) {
  if (!suggestion) return null;

  const anonymous = Boolean(suggestion.isAnonymous);
  const author = !anonymous && includeAuthor && suggestion.author ? serializeUser(suggestion.author) : null;

  return {
    id: suggestion.id,
    title: suggestion.title,
    description: suggestion.description,
    category: suggestion.category,
    status: suggestion.status,
    isAnonymous: anonymous,
    photoUrl: suggestion.photoUrl ?? null,
    location: suggestion.location ?? null,
    latitude: suggestion.latitude ?? null,
    longitude: suggestion.longitude ?? null,
    upvoteCount: suggestion.upvoteCount ?? 0,
    // Preserve legacy/public-facing submitter fields; hide when anonymous.
    submitterName: anonymous ? null : (suggestion.submitterName ?? suggestion.author?.name ?? null),
    submitterEmail: anonymous ? null : (suggestion.submitterEmail ?? null),
    adminResponse: suggestion.adminResponse ?? null,
    createdAt: suggestion.createdAt,
    updatedAt: suggestion.updatedAt,
    authorId: anonymous ? null : (suggestion.authorId ?? null),
    author,
    departmentId: suggestion.departmentId ?? null,
    department: suggestion.department
      ? {
          id: suggestion.department.id,
          name: suggestion.department.name,
          ...(suggestion.department.wardArea !== undefined ? { wardArea: suggestion.department.wardArea } : {}),
          ...(suggestion.department.description !== undefined ? { description: suggestion.department.description } : {}),
        }
      : null,
    replies: Array.isArray(suggestion.replies)
      ? suggestion.replies.map((reply) => ({
          id: reply.id,
          message: reply.message,
          isOfficial: reply.isOfficial,
          createdAt: reply.createdAt,
          authorId: reply.authorId ?? null,
          author: serializeUser(reply.author),
        }))
      : undefined,
    statusLogs: Array.isArray(suggestion.statusLogs)
      ? suggestion.statusLogs.map((log) => ({
          id: log.id,
          fromStatus: log.fromStatus ?? null,
          toStatus: log.toStatus,
          note: log.note ?? null,
          createdAt: log.createdAt,
          changedById: log.changedById ?? null,
          changedBy: serializeUser(log.changedBy),
        }))
      : undefined,
  };
}

export function serializeSuggestionList(items, options) {
  return items.map((item) => serializeSuggestion(item, options));
}
