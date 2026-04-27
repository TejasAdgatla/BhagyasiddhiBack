const supabase = require('../config/db');

/**
 * Logs a system event to the audit_logs table.
 */
async function logEvent(eventType, entityType, entityId, actorId, metadata = {}) {
  try {
    const { error } = await supabase
      .from('audit_logs')
      .insert({
        event_type: eventType,
        entity_type: entityType,
        entity_id: entityId,
        actor_id: actorId,
        metadata
      });

    if (error) {
       console.error('Failed to write audit log:', error);
    }
  } catch (err) {
    console.error('Audit Service Error:', err);
  }
}

module.exports = { logEvent };
