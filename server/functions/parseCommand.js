/**
 * Parse WhatsApp command message
 * @param {string} text - Message text
 * @param {Array} mediaUrls - Array of media URLs (for UPLOAD)
 * @returns {Object} Parsed command object
 */
function parseCommand(text, mediaUrls = []) {
  const trimmed = text.trim();
  const parts = trimmed.split(/\s+/);
  const action = parts[0].toUpperCase();

  const result = {
    action: null,
    folder: null,
    file: null,
    source: null,
    target: null,
    newName: null,
    filename: null,
    mediaUrls,
    error: null,
  };

  try {
    switch (action) {
      case 'LIST':
        // LIST /FolderName
        result.action = 'LIST';
        result.folder = parts[1] || '/';
        break;

      case 'DELETE':
        // DELETE /FolderName/file.pdf
        result.action = 'DELETE';
        if (!parts[1]) {
          result.error = 'DELETE requires file path';
          return result;
        }
        result.file = parts[1];
        result.folder = parts[1].substring(0, parts[1].lastIndexOf('/')) || '/';
        break;

      case 'MOVE':
        // MOVE /FolderName/file.pdf /Archive
        result.action = 'MOVE';
        if (!parts[1] || !parts[2]) {
          result.error = 'MOVE requires source and target paths';
          return result;
        }
        result.source = parts[1];
        result.target = parts[2];
        result.file = parts[1].substring(parts[1].lastIndexOf('/') + 1);
        break;

      case 'RENAME':
        // RENAME /FolderName/file.pdf NewFileName.pdf
        result.action = 'RENAME';
        if (!parts[1] || !parts[2]) {
          result.error = 'RENAME requires file path and new name';
          return result;
        }
        result.file = parts[1];
        result.newName = parts[2];
        result.folder = parts[1].substring(0, parts[1].lastIndexOf('/')) || '/';
        break;

      case 'SUMMARY':
        // SUMMARY /FolderName
        result.action = 'SUMMARY';
        result.folder = parts[1] || '/';
        break;

      case 'UPLOAD':
        // UPLOAD /Reports new_report.pdf (with media attachment)
        result.action = 'UPLOAD';
        if (!parts[1]) {
          result.error = 'UPLOAD requires target folder';
          return result;
        }
        result.folder = parts[1];
        result.filename = parts[2] || null; // Optional custom filename
        if (mediaUrls.length === 0) {
          result.error = 'UPLOAD requires media attachment';
          return result;
        }
        break;

      default:
        result.error = `Unknown command: ${action}. Available: LIST, DELETE, MOVE, RENAME, SUMMARY, UPLOAD`;
    }
  } catch (error) {
    result.error = `Parse error: ${error.message}`;
  }

  return result;
}

module.exports = { parseCommand };
