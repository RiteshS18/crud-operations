const express = require("express")
const mongoose = require("mongoose")
const path = require("path")

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))


app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "client.html"))
})


mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err))

const studentSchema = new mongoose.Schema({
  rno:  { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  age:  { type: Number, required: true },
  gpa:  { type: Number, required: true }
})

const Student = mongoose.model("Student", studentSchema)


app.post("/students", async (req, res) => {
  try {
    const { rno, name, age, gpa } = req.body
    const student = new Student({ rno, name, age, gpa })
    await student.save()
    res.json({ success: true, message: "Student added successfully!", student })
  } catch (err) {
    res.status(400).json({ success: false, message: err.message })
  }
})

app.get("/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ rno: 1 })
    res.json({ success: true, students })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

app.get("/students/:rno", async (req, res) => {
  try {
    const student = await Student.findOne({ rno: req.params.rno })
    if (!student) return res.status(404).json({ success: false, message: "Student not found" })
    res.json({ success: true, student })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})


app.put("/students/:rno", async (req, res) => {
  try {
    const { name, age, gpa } = req.body
    const student = await Student.findOneAndUpdate(
      { rno: req.params.rno },
      { name, age, gpa },
      { new: true }
    )
    if (!student) return res.status(404).json({ success: false, message: "Student not found" })
    res.json({ success: true, message: "Student updated successfully!", student })
  } catch (err) {
    res.status(400).json({ success: false, message: err.message })
  }
})


app.delete("/students/:rno", async (req, res) => {
  try {
    const student = await Student.findOneAndDelete({ rno: req.params.rno })
    if (!student) return res.status(404).json({ success: false, message: "Student not found" })
    res.json({ success: true, message: "Student deleted successfully!" })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})


app.listen(8080, () => console.log("Server running at http://localhost:8080"))