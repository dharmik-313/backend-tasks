"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// import express from "express";
var userRoutes_1 = require("./routes/userRoutes");
var express = require("express");
var app = express();
app.use(express.json());
app.get("/ping", function (req, res) {
    res.send("pong");
});
app.use("/users", userRoutes_1.default);
app.listen(3000, function () {
    console.log("Server running on port 3000");
});
