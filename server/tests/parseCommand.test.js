const { parseCommand } = require('../functions/parseCommand');

describe('parseCommand', () => {
  describe('LIST command', () => {
    it('should parse LIST with folder', () => {
      const result = parseCommand('LIST /Documents');
      expect(result.action).toBe('LIST');
      expect(result.folder).toBe('/Documents');
      expect(result.error).toBeNull();
    });

    it('should default to root folder', () => {
      const result = parseCommand('LIST');
      expect(result.action).toBe('LIST');
      expect(result.folder).toBe('/');
    });
  });

  describe('DELETE command', () => {
    it('should parse DELETE with file path', () => {
      const result = parseCommand('DELETE /Documents/report.pdf');
      expect(result.action).toBe('DELETE');
      expect(result.file).toBe('/Documents/report.pdf');
      expect(result.folder).toBe('/Documents');
      expect(result.error).toBeNull();
    });

    it('should error without file path', () => {
      const result = parseCommand('DELETE');
      expect(result.error).toBe('DELETE requires file path');
    });
  });

  describe('MOVE command', () => {
    it('should parse MOVE with source and target', () => {
      const result = parseCommand('MOVE /Documents/file.pdf /Archive');
      expect(result.action).toBe('MOVE');
      expect(result.source).toBe('/Documents/file.pdf');
      expect(result.target).toBe('/Archive');
      expect(result.file).toBe('file.pdf');
      expect(result.error).toBeNull();
    });

    it('should error without target', () => {
      const result = parseCommand('MOVE /Documents/file.pdf');
      expect(result.error).toBe('MOVE requires source and target paths');
    });
  });

  describe('RENAME command', () => {
    it('should parse RENAME with file and new name', () => {
      const result = parseCommand('RENAME /Documents/draft.pdf final.pdf');
      expect(result.action).toBe('RENAME');
      expect(result.file).toBe('/Documents/draft.pdf');
      expect(result.newName).toBe('final.pdf');
      expect(result.folder).toBe('/Documents');
      expect(result.error).toBeNull();
    });

    it('should error without new name', () => {
      const result = parseCommand('RENAME /Documents/draft.pdf');
      expect(result.error).toBe('RENAME requires file path and new name');
    });
  });

  describe('SUMMARY command', () => {
    it('should parse SUMMARY with folder', () => {
      const result = parseCommand('SUMMARY /Reports');
      expect(result.action).toBe('SUMMARY');
      expect(result.folder).toBe('/Reports');
      expect(result.error).toBeNull();
    });
  });

  describe('UPLOAD command', () => {
    it('should parse UPLOAD with folder and filename', () => {
      const result = parseCommand('UPLOAD /Reports Q4_Report.pdf', ['https://media.url']);
      expect(result.action).toBe('UPLOAD');
      expect(result.folder).toBe('/Reports');
      expect(result.filename).toBe('Q4_Report.pdf');
      expect(result.mediaUrls).toEqual(['https://media.url']);
      expect(result.error).toBeNull();
    });

    it('should error without media', () => {
      const result = parseCommand('UPLOAD /Reports file.pdf');
      expect(result.error).toBe('UPLOAD requires media attachment');
    });

    it('should error without folder', () => {
      const result = parseCommand('UPLOAD', ['https://media.url']);
      expect(result.error).toBe('UPLOAD requires target folder');
    });
  });

  describe('Unknown command', () => {
    it('should return error for unknown command', () => {
      const result = parseCommand('INVALID /path');
      expect(result.error).toContain('Unknown command');
    });
  });

  describe('Case insensitivity', () => {
    it('should handle lowercase commands', () => {
      const result = parseCommand('list /Documents');
      expect(result.action).toBe('LIST');
    });
  });
});
