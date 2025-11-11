import React, { useState, useEffect } from "react";
import { CssBaseline, Grid } from "@material-ui/core";

import { getPlacesData, getWeatherData } from "./api";

import Header from "./components/Header/Header";
import List from "./components/List/List";
import Map from "./components/Map/Map";

export const App = () => {
  const [places, setPlaces] = useState([]);
  const [weatherData, setWeatherData] = useState([]);

  const [filteredPlaces, setFilteredPlaces] = useState([]);
  const [childClicked, setChildClicked] = useState(null);

  const [coordinates, setCoordinates] = useState({ lat: null, lng: null });

  const [bounds, setBounds] = useState({});

  const [isLoading, setIsLoading] = useState(false);
  const [type, setType] = useState("restaurants");
  const [rating, setRating] = useState("");

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        setCoordinates({ lat: latitude, lng: longitude });
      }
    );
  }, []);

  useEffect(() => {
    if (!places?.length) {
      setFilteredPlaces([]);
      return;
    }
    const filteredPlaces = places.filter((place) => place.rating > rating);

    setFilteredPlaces(filteredPlaces);
  }, [rating, places]);

  // ✅ Updated effect to remove ESLint warning
  useEffect(() => {
    if (
      !bounds.sw ||
      !bounds.ne ||
      coordinates.lat === null ||
      coordinates.lng === null
    )
      return;

    setIsLoading(true);

    const fetchWeather = async () => {
      const data = await getWeatherData(coordinates.lat, coordinates.lng);
      setWeatherData(data);
    };

    const fetchPlaces = async () => {
      const data = await getPlacesData(type, bounds.sw, bounds.ne);
      setPlaces(data?.filter((place) => place.name && place.num_reviews > 0));
      setFilteredPlaces([]);
      setIsLoading(false);
    };

    fetchWeather();
    fetchPlaces();
  }, [type, bounds, coordinates.lat, coordinates.lng]);

  console.log(
    "Rendering Places:",
    filteredPlaces.length ? filteredPlaces : places
  );

  return (
    <>
      <CssBaseline />
      <Header setCoordinates={setCoordinates} setBounds={setBounds} />

      <Grid container spacing={3} sx={{ padding: 2 }}>
        <Grid item xs={12} md={4}>
          <List
            places={filteredPlaces.length ? filteredPlaces : places}
            childClicked={childClicked}
            isLoading={isLoading}
            type={type}
            setType={setType}
            rating={rating}
            setRating={setRating}
          />
        </Grid>

        <Grid item xs={12} md={8}>
          <Map
            setCoordinates={setCoordinates}
            setBounds={setBounds}
            coordinates={coordinates}
            places={filteredPlaces.length ? filteredPlaces : places}
            setChildClicked={setChildClicked}
            weatherData={weatherData}
          />
        </Grid>
      </Grid>
    </>
  );
};

export default App;
