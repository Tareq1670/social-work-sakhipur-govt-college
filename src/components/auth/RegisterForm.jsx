"use client";

import { useRouter } from "next/navigation";
import { Button, Input, Select, ListBox } from "@heroui/react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import ImageUpload from "@/components/shared/ImageUpload";
import { Eye, EyeOff } from "lucide-react";

const passwordValid = (p) =>
  p.length >= 8 && /[0-9]/.test(p) && /[A-Z]/.test(p);

export default function RegisterForm() {
  const router = useRouter();
  const [role, setRole] = useState("student");
  const [avatar, setAvatar] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => setIsPasswordVisible(!isPasswordVisible);
  const toggleConfirmPasswordVisibility = () => setIsConfirmPasswordVisible(!isConfirmPasswordVisible);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    year: "",
    section: "",
    studentId: "",
    designation: "",
    department: "Social Work",
    qualifications: "",
  });

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!passwordValid(form.password)) {
      setError("Password must be at least 8 chars with an uppercase letter and a number.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone || undefined,
      password: form.password,
      avatar: avatar[0] || "",
    };
    const isTeacher = role === "teacher";
    if (isTeacher) {
      payload.designation = form.designation;
      payload.department = form.department;
      payload.qualifications = form.qualifications;
    } else {
      payload.year = form.year;
      payload.section = form.section;
      payload.studentId = form.studentId;
    }
    const { error: signUpError } = await authClient.signUp.email(payload);
    setLoading(false);
    if (signUpError) {
      setError(signUpError.message || "Registration failed. Please try again.");
      return;
    }
    router.push("/");
  };

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-md space-y-4 rounded-2xl border border-separator bg-card p-6 shadow-sm"
    >
      <div>
        <h1 className="text-2xl font-bold">Register</h1>
        <p className="text-sm text-muted">Join the Social Work Department</p>
      </div>

      <Input
        label="Full Name"
        placeholder="Your name"
        isRequired
        value={form.name}
        onChange={set("name")}
      />
      <Input
        type="email"
        label="Email"
        placeholder="you@example.com"
        isRequired
        value={form.email}
        onChange={set("email")}
      />
      <Input
        label="Phone"
        placeholder="01XXXXXXXXX"
        value={form.phone}
        onChange={set("phone")}
      />
      <Input
        type={isPasswordVisible ? "text" : "password"}
        label="Password"
        placeholder="At least 8 chars, 1 uppercase, 1 number"
        isRequired
        value={form.password}
        onChange={set("password")}
        endContent={
          <button
            className="focus:outline-none cursor-pointer"
            type="button"
            onClick={togglePasswordVisibility}
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
          >
            {isPasswordVisible ? (
              <EyeOff className="h-4 w-4 text-default-400" />
            ) : (
              <Eye className="h-4 w-4 text-default-400" />
            )}
          </button>
        }
      />
      <Input
        type={isConfirmPasswordVisible ? "text" : "password"}
        label="Confirm Password"
        placeholder="Repeat password"
        isRequired
        value={form.confirmPassword}
        onChange={set("confirmPassword")}
        endContent={
          <button
            className="focus:outline-none cursor-pointer"
            type="button"
            onClick={toggleConfirmPasswordVisibility}
            aria-label={isConfirmPasswordVisible ? "Hide password" : "Show password"}
          >
            {isConfirmPasswordVisible ? (
              <EyeOff className="h-4 w-4 text-default-400" />
            ) : (
              <Eye className="h-4 w-4 text-default-400" />
            )}
          </button>
        }
      />

      <Select
        label="I am a…"
        selectedKey={role}
        onSelectionChange={(key) => {
          if (key) setRole(key);
        }}
      >
        <Select.Trigger>
          <Select.Value placeholder="Select your role" />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            <ListBox.Item id="student" textValue="Student">
              Student
            </ListBox.Item>
            <ListBox.Item id="teacher" textValue="Teacher">
              Teacher
            </ListBox.Item>
          </ListBox>
        </Select.Popover>
      </Select>

      {role === "teacher" ? (
        <>
          <Input label="Designation" placeholder="e.g. Lecturer, Dept. Head" isRequired value={form.designation} onChange={set("designation")} />
          <Input label="Department" isRequired value={form.department} onChange={set("department")} />
          <Input label="Qualifications" placeholder="e.g. MSS in Social Work" value={form.qualifications} onChange={set("qualifications")} />
        </>
      ) : (
        <>
          <Select
            label="Year"
            selectedKey={form.year || null}
            onSelectionChange={(key) => {
              if (key) setForm((f) => ({ ...f, year: key }));
            }}
          >
            <Select.Trigger>
              <Select.Value placeholder="Select year" />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {["1st", "2nd", "3rd", "4th/final"].map((y) => (
                  <ListBox.Item key={y} id={y} textValue={`${y} year`}>
                    {`${y} year`}
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
          <Input label="Section" placeholder="e.g. A, B" isRequired value={form.section} onChange={set("section")} />
          <Input label="Student ID" placeholder="e.g. SW-2024-001" isRequired value={form.studentId} onChange={set("studentId")} />
        </>
      )}

      <div>
        <p className="mb-1 text-sm font-medium">Profile Picture (optional)</p>
        <ImageUpload multiple={false} onUpload={setAvatar} />
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}
      <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
        Register
      </Button>
    </form>
  );
}