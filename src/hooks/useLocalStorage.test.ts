import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns initialValue when key is missing in localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', ['default']));
    expect(result.current[0]).toEqual(['default']);
  });

  it('reads and parses an existing valid JSON value from localStorage', () => {
    window.localStorage.setItem('test-key', JSON.stringify({ count: 42 }));
    const { result } = renderHook(() => useLocalStorage('test-key', { count: 0 }));

    expect(result.current[0]).toEqual({ count: 42 });
  });

  it('falls back to initialValue when localStorage contains invalid JSON', () => {
    window.localStorage.setItem('test-key', '{broken-json');
    const { result } = renderHook(() => useLocalStorage('test-key', 'fallback'));

    expect(result.current[0]).toBe('fallback');
  });

  it('updates state and writes new value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    act(() => {
      result.current[1]('updated');
    });

    expect(result.current[0]).toBe('updated');
    expect(window.localStorage.getItem('test-key')).toBe(JSON.stringify('updated'));
  });
});
