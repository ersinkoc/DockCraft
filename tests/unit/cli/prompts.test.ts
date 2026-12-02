import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as readline from 'readline';
import { prompt, confirm, select, multiselect } from '../../../src/cli/prompts.js';

// Mock readline module
vi.mock('readline', () => ({
  createInterface: vi.fn(),
}));

describe('CLI prompts', () => {
  let originalArgv: string[];
  const mockQuestion = vi.fn();
  const mockClose = vi.fn();
  const mockRl = {
    question: mockQuestion,
    close: mockClose,
  };

  beforeEach(() => {
    originalArgv = process.argv;
    process.argv = ['node', 'script.js'];
    vi.clearAllMocks();
    vi.mocked(readline.createInterface).mockReturnValue(mockRl as any);
  });

  afterEach(() => {
    process.argv = originalArgv;
  });

  describe('prompt', () => {
    it('returns default value when --yes flag is set', async () => {
      process.argv = ['node', 'script.js', '--yes'];
      const result = await prompt('Enter name', 'default-name');
      expect(result).toBe('default-name');
      expect(readline.createInterface).not.toHaveBeenCalled();
    });

    it('returns default value when -y flag is set', async () => {
      process.argv = ['node', 'script.js', '-y'];
      const result = await prompt('Enter name', 'default-name');
      expect(result).toBe('default-name');
      expect(readline.createInterface).not.toHaveBeenCalled();
    });

    it('returns empty string as default', async () => {
      process.argv = ['node', 'script.js', '-y'];
      const result = await prompt('Enter name');
      expect(result).toBe('');
    });

    it('prompts for input with default value', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('User Input');
      });

      const result = await prompt('Enter your name', 'Default');

      expect(readline.createInterface).toHaveBeenCalledWith({
        input: process.stdin,
        output: process.stdout,
      });
      expect(mockQuestion).toHaveBeenCalledWith(
        'Enter your name (Default): ',
        expect.any(Function)
      );
      expect(mockClose).toHaveBeenCalled();
      expect(result).toBe('User Input');
    });

    it('prompts for input without default value', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('Custom Input');
      });

      const result = await prompt('Enter value');

      expect(mockQuestion).toHaveBeenCalledWith('Enter value: ', expect.any(Function));
      expect(result).toBe('Custom Input');
    });

    it('uses default value when answer is empty', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('');
      });

      const result = await prompt('Enter name', 'Fallback');

      expect(result).toBe('Fallback');
    });
  });

  describe('confirm', () => {
    it('returns true when --yes flag is set', async () => {
      process.argv = ['node', 'script.js', '--yes'];
      const result = await confirm('Continue?');
      expect(result).toBe(true);
      expect(readline.createInterface).not.toHaveBeenCalled();
    });

    it('returns true when -y flag is set', async () => {
      process.argv = ['node', 'script.js', '-y'];
      const result = await confirm('Continue?');
      expect(result).toBe(true);
      expect(readline.createInterface).not.toHaveBeenCalled();
    });

    it('returns true for "y" answer', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('y');
      });

      const result = await confirm('Continue?');

      expect(result).toBe(true);
      expect(mockQuestion).toHaveBeenCalledWith('Continue? (y/N): ', expect.any(Function));
    });

    it('returns true for "Y" answer', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('Y');
      });

      const result = await confirm('Continue?');

      expect(result).toBe(true);
    });

    it('returns true for "yes" answer', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('yes');
      });

      const result = await confirm('Continue?');

      expect(result).toBe(true);
    });

    it('returns true for "YES" answer', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('YES');
      });

      const result = await confirm('Continue?');

      expect(result).toBe(true);
    });

    it('returns false for "n" answer', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('n');
      });

      const result = await confirm('Continue?');

      expect(result).toBe(false);
    });

    it('returns false for empty answer', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('');
      });

      const result = await confirm('Continue?');

      expect(result).toBe(false);
    });

    it('returns false for "no" answer', async () => {
      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('no');
      });

      const result = await confirm('Continue?');

      expect(result).toBe(false);
    });
  });

  describe('select', () => {
    it('returns first option when --yes flag is set', async () => {
      process.argv = ['node', 'script.js', '--yes'];
      const options = ['option1', 'option2', 'option3'];
      const result = await select('Choose one', options);
      expect(result).toBe('option1');
      expect(readline.createInterface).not.toHaveBeenCalled();
    });

    it('returns empty string when options array is empty', async () => {
      process.argv = ['node', 'script.js', '-y'];
      const result = await select('Choose one', []);
      expect(result).toBe('');
    });

    it('displays options and returns selected', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('2');
      });

      const result = await select('Choose an option', ['Apple', 'Banana', 'Cherry']);

      expect(result).toBe('Banana');
      expect(mockQuestion).toHaveBeenCalledWith('Select (1-3): ', expect.any(Function));
      consoleSpy.mockRestore();
    });

    it('returns first option for invalid index', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('10');
      });

      const result = await select('Choose', ['Option 1', 'Option 2']);

      expect(result).toBe('Option 1');
      consoleSpy.mockRestore();
    });

    it('returns first option for non-numeric input', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('abc');
      });

      const result = await select('Choose', ['Option 1', 'Option 2']);

      expect(result).toBe('Option 1');
      consoleSpy.mockRestore();
    });

    it('returns first option for zero index', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('0');
      });

      const result = await select('Choose', ['Option 1', 'Option 2']);

      expect(result).toBe('Option 1');
      consoleSpy.mockRestore();
    });

    it('handles empty answer', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('');
      });

      const result = await select('Choose', ['Option 1', 'Option 2']);

      expect(result).toBe('Option 1');
      consoleSpy.mockRestore();
    });

    it('selects first option with index 1', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('1');
      });

      const result = await select('Choose', ['First', 'Second']);

      expect(result).toBe('First');
      consoleSpy.mockRestore();
    });

    it('selects last option with max index', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('3');
      });

      const result = await select('Choose', ['A', 'B', 'C']);

      expect(result).toBe('C');
      consoleSpy.mockRestore();
    });
  });

  describe('multiselect', () => {
    it('returns all options when --yes flag is set', async () => {
      process.argv = ['node', 'script.js', '--yes'];
      const options = ['opt1', 'opt2', 'opt3'];
      const result = await multiselect('Choose multiple', options);
      expect(result).toEqual(['opt1', 'opt2', 'opt3']);
      expect(readline.createInterface).not.toHaveBeenCalled();
    });

    it('returns empty array when options array is empty', async () => {
      process.argv = ['node', 'script.js', '-y'];
      const result = await multiselect('Choose multiple', []);
      expect(result).toEqual([]);
    });

    it('returns selected options', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('1,3');
      });

      const result = await multiselect('Choose options', ['Apple', 'Banana', 'Cherry']);

      expect(result).toEqual(['Apple', 'Cherry']);
      consoleSpy.mockRestore();
    });

    it('handles spaces in comma-separated input', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('1, 2, 3');
      });

      const result = await multiselect('Choose', ['A', 'B', 'C']);

      expect(result).toEqual(['A', 'B', 'C']);
      consoleSpy.mockRestore();
    });

    it('filters out invalid indices', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('1,2,10,0');
      });

      const result = await multiselect('Choose', ['A', 'B', 'C']);

      expect(result).toEqual(['A', 'B']);
      consoleSpy.mockRestore();
    });

    it('returns first option when selection is empty', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('10,20');
      });

      const result = await multiselect('Choose', ['Option 1', 'Option 2']);

      expect(result).toEqual(['Option 1']);
      consoleSpy.mockRestore();
    });

    it('handles empty answer', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('');
      });

      const result = await multiselect('Choose', ['Option 1', 'Option 2']);

      expect(result).toEqual(['Option 1']);
      consoleSpy.mockRestore();
    });

    it('handles single selection', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('2');
      });

      const result = await multiselect('Choose', ['A', 'B', 'C']);

      expect(result).toEqual(['B']);
      consoleSpy.mockRestore();
    });

    it('handles duplicate selections', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      mockQuestion.mockImplementation((query: string, callback: (answer: string) => void) => {
        callback('1,1,2');
      });

      const result = await multiselect('Choose', ['A', 'B', 'C']);

      expect(result).toEqual(['A', 'A', 'B']);
      consoleSpy.mockRestore();
    });
  });
});
