var payUMoney = require("payumoney_nodejs");
payUMoney.setProdKeys("6PqKSK15", "sAOVPuJG2X"); //merchant key and salt key

payUMoney.isProdMode(true);

const mongoose = require("mongoose");
const express = require("express");

mongoose
  .connect("mongodb://127.0.0.1:27017/cdac2025")
  .then(() => console.log("Connected!"));

const Schema = mongoose.Schema;

const BlogPost = new Schema({
  name: String,
  email: String,
  password: Number,
});

const MyModel = mongoose.model("users", BlogPost);

const app = express();

app.use(express.urlencoded()); //for form tag use this to capture data

app.get("/register", (req, res) => {
  res.render("register.ejs");
});

app.get("/login", (req, res) => {
  res.render("login.ejs");
});

app.get("/users", async (req, res) => {
  //   res.render("users.ejs");
  try {
    const result = await MyModel.find();
    res.render("users.ejs", {
      data: result,
    });
  } catch (err) {
    res.send("Error " + err);
  }
});

app.post("/registerAction", async (req, res) => {
  try {
    let record = new MyModel(req.body);
    await record.save();
    res.redirect("/users");
  } catch (error) {
    res.send("Error " + error);
  }
});

app.post("/payment", (req, res) => {
  req.body.txnid = Math.round(Math.random() * 1000000);
  req.body.surl = "http://localhost:3000/success";
  req.body.furl = "http://localhost:3000/failure";

  console.log(req.body);

  payUMoney.pay(req.body, function (error, response) {
    if (error) {
      // Some error console.log(response);
    } else {
    console.log(response);

      // You will get a link in response to redirect to payUMoney
      res.redirect(response);
    }
  });
  // console.log(req.body);
});
app.post("/success", (req, res) => {
  res.send("Payment successfull");
});

app.post("/failure", (req, res) => {
  res.send("Payment failed");
});

app.listen(3000);
