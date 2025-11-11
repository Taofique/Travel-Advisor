import React, { useRef } from "react"; // <-- add useRef
import GoogleMapReact from "google-map-react";
import { Paper, Typography, useMediaQuery } from "@material-ui/core";
import LocationOnOutlinedIcon from "@material-ui/icons/LocationOnOutlined";
import { Rating } from "@material-ui/lab";

import useStyles from "./styles";

const Map = ({
  setCoordinates,
  setBounds,
  coordinates,
  places,
  setChildClicked,
  weatherData,
}) => {
  const classes = useStyles();
  const isDesktop = useMediaQuery("(min-width:600px)");

  // <-- create a ref to store the timeout
  const debounceRef = useRef(null);

  return (
    <div className={classes.mapContainer}>
      <GoogleMapReact
        bootstrapURLKeys={{ key: process.env.REACT_APP_GOOGLE_MAPS_API_KEY }}
        defaultCenter={coordinates}
        center={coordinates}
        defaultZoom={14}
        margin={[50, 50, 50, 50]}
        options={""}
        onChange={(e) => {
          // clear previous timeout
          if (debounceRef.current) clearTimeout(debounceRef.current);

          // set a new timeout to delay the state updates
          debounceRef.current = setTimeout(() => {
            setCoordinates({ lat: e.center.lat, lng: e.center.lng });
            setBounds({ ne: e.marginBounds.ne, sw: e.marginBounds.sw });
          }, 500); // <-- 500ms delay after user stops moving
        }}
        onChildClick={(child) => {
          setChildClicked(child);
        }}
      >
        {places?.map((place, i) => (
          <div
            className={classes.markerContainer}
            lat={Number(place.latitude)}
            lng={Number(place.longitude)}
            key={i}
          >
            {!isDesktop ? (
              <LocationOnOutlinedIcon color="primary" fontSize="large" />
            ) : (
              <Paper elevation={3} className={classes.paper}>
                <Typography
                  className={classes.Typography}
                  variant="subtitle2"
                  gutterBottom
                >
                  {place.name}
                </Typography>

                <img
                  className={classes.pointer}
                  src={
                    place.photo
                      ? place.photo.images.large.url
                      : "https://www.foodserviceandhospitality.com/wp-content/uploads/2016/09/Restaurant-Placeholder-001.jpg"
                  }
                  alt={place.name}
                />

                <Rating size="small" value={Number(place.rating)} readOnly />
              </Paper>
            )}
          </div>
        ))}
        {weatherData?.coord && (
          <div
            lat={weatherData.coord.lat}
            lng={weatherData.coord.lon}
            style={{
              transform: "translate(-50%, -50%)",
              zIndex: 1000, // bring above other markers
              position: "relative", // ensure zIndex works
            }}
          >
            <Paper
              elevation={8}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "8px 12px",
                borderRadius: "12px",
                background: "linear-gradient(145deg, #fefefe, #e0f7fa)", // nicer gradient
                backdropFilter: "blur(6px)",
                border: "1px solid rgba(0,0,0,0.1)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                minWidth: "70px",
              }}
            >
              <img
                src={`http://openweathermap.org/img/w/${weatherData.weather[0].icon}.png`}
                alt="Weather Icon"
                style={{
                  width: "50px",
                  height: "50px",
                  marginBottom: "4px",
                }}
              />

              <Typography
                variant="subtitle2"
                style={{ fontWeight: 600, color: "#00796b" }}
              >
                {weatherData.weather[0].description}
              </Typography>

              <Typography
                variant="subtitle2"
                style={{ fontWeight: 600, color: "#00796b" }}
              >
                {Math.round(weatherData.main.temp)}°C
              </Typography>

              <Typography
                variant="caption"
                style={{ opacity: 0.75, color: "#004d40" }}
              >
                {weatherData.main.temp}K
              </Typography>
            </Paper>
          </div>
        )}
      </GoogleMapReact>
    </div>
  );
};

export default Map;
