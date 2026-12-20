'use client';

import { createContext, useContext, useState } from 'react';

// Le Context : une "boîte" partagée par toute l'application.
// Elle contient la personne connectée (ou null si personne).
const UserContext = createContext(null);

// Le Provider pose la boîte autour de l'application (dans layout.js) :
// tous les composants à l'intérieur peuvent lire et modifier "user".
export function UserProvider({ children }) {
	const [user, setUser] = useState(null);

	return (
		<UserContext.Provider value={{ user, setUser }}>
			{children}
		</UserContext.Provider>
	);
}

// Raccourci pour ouvrir la boîte : const { user, setUser } = useUser();
export function useUser() {
	return useContext(UserContext);
}
