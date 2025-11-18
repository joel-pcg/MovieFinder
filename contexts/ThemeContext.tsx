import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Theme {
  name: 'light' | 'dark';
  background: string;
  cardBackground: string;
  text: string;
  secondaryText: string;
  textSecondary: string; // Added for compatibility
  border: string;
  primary: string;
  statusBar: 'light' | 'dark'; // Added for StatusBar
}

const lightTheme: Theme = {
  name: 'light',
  background: '#FFFFFF',
  cardBackground: '#F8F9FA',
  text: '#000000',
  secondaryText: '#666666',
  textSecondary: '#666666', // Added for compatibility
  border: '#E0E0E0',
  primary: '#007AFF',
  statusBar: 'dark', // Added for StatusBar
};

const darkTheme: Theme = {
  name: 'dark',
  background: '#1a1a1a',
  cardBackground: '#2a2a2a',
  text: '#FFFFFF',
  secondaryText: '#999999',
  textSecondary: '#999999', // Added for compatibility
  border: '#333333',
  primary: '#007AFF',
  statusBar: 'light', // Added for StatusBar
};

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};