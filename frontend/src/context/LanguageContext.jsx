import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
    en: {
        explore: "Explore",
        myTrips: "My Trips",
        admin: "Admin",
        profile: "Profile",
        logout: "Logout",
        login: "Login",
        signup: "Sign Up",
        dashboard_greeting: "Welcome back,",
        your_itineraries: "Your Itineraries",
        create_new_trip: "Create New Trip",
        journey_timeline: "Journey Timeline",
        financials: "Financials",
        split_bill: "Split the Bill",
        smart_packing: "Smart Packing List",
        reviews: "Traveler Reviews",
        invite: "Invite",
        edit_plan: "Edit Plan",
        weather_in: "Weather in",
        total_budget: "Estimated Total",
    },
    es: {
        explore: "Explorar",
        myTrips: "Mis Viajes",
        admin: "Admin",
        profile: "Perfil",
        logout: "Cerrar sesión",
        login: "Acceso",
        signup: "Registrarse",
        dashboard_greeting: "Bienvenido de nuevo,",
        your_itineraries: "Tus Itinerarios",
        create_new_trip: "Crear Nuevo Viaje",
        journey_timeline: "Línea de Tiempo",
        financials: "Finanzas",
        split_bill: "Dividir la Cuenta",
        smart_packing: "Lista de Equipaje",
        reviews: "Reseñas de Viajeros",
        invite: "Invitar",
        edit_plan: "Editar Plan",
        weather_in: "Clima en",
        total_budget: "Total Estimado",
    }
};

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(localStorage.getItem('lang') || 'en');

    useEffect(() => {
        localStorage.setItem('lang', lang);
    }, [lang]);

    const t = (key) => translations[lang][key] || key;

    return (
        <LanguageContext.Provider value={{ lang, setLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
