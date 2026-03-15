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

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function renderResultPage(message, students = []) {
  const rows = students.length
    ? students.map(s =>
      `<tr><td>${escapeHtml(s.rno)}</td><td>${escapeHtml(s.name)}</td><td>${escapeHtml(s.age)}</td><td>${escapeHtml(s.gpa)}</td></tr>`
    ).join("")
    : `<tr><td colspan="4">No records</td></tr>`

  return `<!DOCTYPE html>
<html>
<head>
  <title>MongoDB Data</title>
</head>
<body>
  <h3>${escapeHtml(message)}</h3>
  <table border="1" cellpadding="5">
    <thead>
      <tr>
        <th>Roll No</th>
        <th>Name</th>
        <th>Age</th>
        <th>GPA</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>
  <br>
  <a href="/">Back</a>
</body>
</html>`
}

app.post("/save", async (req, res) => {
  try {
    const { rno, name, age, gpa } = req.body
    if (!rno || !name || !age || !gpa) {
      return res.send(renderResultPage("Please fill all fields"))
    }

    const student = new Student({
      rno: Number(rno),
      name,
      age: Number(age),
      gpa: Number(gpa)
    })
    await student.save()
    res.send(renderResultPage("Student added successfully!", [student]))
  } catch (err) {
    res.send(renderResultPage(err.message))
  }
})

app.get("/show", async (req, res) => {
  try {
    const { rno } = req.query
    if (!rno) {
      return res.send(renderResultPage("Enter Roll Number to show"))
    }

    const student = await Student.findOne({ rno: Number(rno) })
    if (!student) {
      return res.send(renderResultPage("Student not found"))
    }

    res.send(renderResultPage("Student found", [student]))
  } catch (err) {
    res.send(renderResultPage(err.message))
  }
})

app.get("/showall", async (req, res) => {
  try {
    const students = await Student.find().sort({ rno: 1 })
    res.send(renderResultPage("All Students", students))
  } catch (err) {
    res.send(renderResultPage(err.message))
  }
})

app.post("/update", async (req, res) => {
  try {
    const { rno, name, age, gpa } = req.body
    if (!rno || !name || !age || !gpa) {
      return res.send(renderResultPage("Please fill all fields for update"))
    }

    const student = await Student.findOneAndUpdate(
      { rno: Number(rno) },
      { name, age: Number(age), gpa: Number(gpa) },
      { new: true }
    )

    if (!student) {
      return res.send(renderResultPage("Student not found"))
    }

    res.send(renderResultPage("Student updated successfully!", [student]))
  } catch (err) {
    res.send(renderResultPage(err.message))
  }
})

app.post("/delete", async (req, res) => {
  try {
    const { rno } = req.body
    if (!rno) {
      return res.send(renderResultPage("Enter Roll Number to delete"))
    }

    const student = await Student.findOneAndDelete({ rno: Number(rno) })
    if (!student) {
      return res.send(renderResultPage("Student not found"))
    }

    res.send(renderResultPage("Student deleted successfully!", [student]))
  } catch (err) {
    res.send(renderResultPage(err.message))
  }
})





app.listen(8080, () => console.log("Server running at http://localhost:8080"))