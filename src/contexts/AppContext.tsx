import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import type { AppState, Field, Language, Task } from '../shared/types.js';
import { generateId } from '../shared/utils.js';

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  addField: (field: Omit<Field, 'id' | 'createdAt'>) => void;
  updateField: (id: string, updates: Partial<Field>) => void;
  deleteField: (id: string) => void;
  setLanguage: (language: Language) => void;
  toggleTask: (taskId: string) => void;
}

type AppAction = 
  | { type: 'SET_STATE'; payload: Partial<AppState> }
  | { type: 'ADD_FIELD'; payload: Field }
  | { type: 'UPDATE_FIELD'; payload: { id: string; updates: Partial<Field> } }
  | { type: 'DELETE_FIELD'; payload: string }
  | { type: 'SET_LANGUAGE'; payload: Language }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'SET_WEATHER'; payload: { key: string; data: any } };

const initialState: AppState = {
  fields: [],
  weather: {},
  risks: {},
  tasks: [],
  language: 'en',
  lastSync: new Date().toISOString(),
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.payload };
    
    case 'ADD_FIELD':
      return {
        ...state,
        fields: [...state.fields, action.payload],
      };
    
    case 'UPDATE_FIELD':
      return {
        ...state,
        fields: state.fields.map(field =>
          field.id === action.payload.id 
            ? { ...field, ...action.payload.updates }
            : field
        ),
      };
    
    case 'DELETE_FIELD':
      return {
        ...state,
        fields: state.fields.filter(field => field.id !== action.payload),
      };
    
    case 'SET_LANGUAGE':
      return {
        ...state,
        language: action.payload,
      };
    
    case 'TOGGLE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload
            ? { ...task, completed: !task.completed }
            : task
        ),
      };
    
    case 'SET_WEATHER':
      return {
        ...state,
        weather: {
          ...state.weather,
          [action.payload.key]: action.payload.data,
        },
      };
    
    default:
      return state;
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('agrii-state');
    if (saved) {
      try {
        const parsedState = JSON.parse(saved);
        dispatch({ type: 'SET_STATE', payload: parsedState });
      } catch (error) {
        console.warn('Failed to load saved state:', error);
      }
    }
  }, []);

  // Save to localStorage on state changes
  useEffect(() => {
    localStorage.setItem('agrii-state', JSON.stringify(state));
  }, [state]);

  const addField = (fieldData: Omit<Field, 'id' | 'createdAt'>) => {
    const field: Field = {
      ...fieldData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_FIELD', payload: field });
  };

  const updateField = (id: string, updates: Partial<Field>) => {
    dispatch({ type: 'UPDATE_FIELD', payload: { id, updates } });
  };

  const deleteField = (id: string) => {
    dispatch({ type: 'DELETE_FIELD', payload: id });
  };

  const setLanguage = (language: Language) => {
    dispatch({ type: 'SET_LANGUAGE', payload: language });
  };

  const toggleTask = (taskId: string) => {
    dispatch({ type: 'TOGGLE_TASK', payload: taskId });
  };

  const contextValue: AppContextType = {
    state,
    dispatch,
    addField,
    updateField,
    deleteField,
    setLanguage,
    toggleTask,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}