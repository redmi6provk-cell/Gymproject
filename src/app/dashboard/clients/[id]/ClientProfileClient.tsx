'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Client, Measurement, ProgressPhoto, WorkoutPlan, DietPlan, TrainerNote } from '@/types';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Scale, 
  Image as ImageIcon, 
  Dumbbell, 
  Apple, 
  FileText, 
  Phone, 
  Calendar, 
  Plus, 
  Trash2, 
  Edit3, 
  Sparkles,
  ArrowLeft,
  X,
  Upload,
  CheckCircle,
  Link as LinkIcon
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ResponsiveContainer 
} from 'recharts';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ClientProfileClient({ id }: { id: string }) {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [activeTab, setActiveTab] = useState('details');
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  // Lists
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [notes, setNotes] = useState<TrainerNote[]>([]);

  // Modals / Edit states
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isAddMeasurementOpen, setIsAddMeasurementOpen] = useState(false);
  
  // Edit Profile Form state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editGender, setEditGender] = useState('Male');
  const [editHeight, setEditHeight] = useState('');
  const [editWeight, setEditWeight] = useState('');
  const [editGoal, setEditGoal] = useState('Fat Loss');
  const [editMedicalIssues, setEditMedicalIssues] = useState('');
  const [editNotes, setEditNotes] = useState('');
  
  // Add Measurement Form state
  const [measWeight, setMeasWeight] = useState('');
  const [measBodyFat, setMeasBodyFat] = useState('');
  const [measChest, setMeasChest] = useState('');
  const [measWaist, setMeasWaist] = useState('');
  const [measArms, setMeasArms] = useState('');
  const [measThigh, setMeasThigh] = useState('');
  const [measDate, setMeasDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Add Photo Form state
  const [photoType, setPhotoType] = useState<'front' | 'side' | 'back'>('front');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoInputMode, setPhotoInputMode] = useState<'file' | 'url'>('file');

  // Diet Plan state
  const [dietMeal1, setDietMeal1] = useState('');
  const [dietMeal2, setDietMeal2] = useState('');
  const [dietMeal3, setDietMeal3] = useState('');
  const [dietProtein, setDietProtein] = useState('');
  const [dietCalories, setDietCalories] = useState('');
  const [dietSaving, setDietSaving] = useState(false);

  // Workout state
  const [activeDay, setActiveDay] = useState('Monday');
  const [isEditingWorkout, setIsEditingWorkout] = useState(false);
  const [editedDayWorkouts, setEditedDayWorkouts] = useState<Partial<WorkoutPlan>[]>([]);

  // Notes state
  const [newNote, setNewNote] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  // Fetch client details and related lists
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch Client Profile
      const { data: clientData, error: clientErr } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single();

      if (clientErr) throw clientErr;
      setClient(clientData);

      // Populate edit profile inputs
      setEditName(clientData.name);
      setEditPhone(clientData.phone);
      setEditAge(clientData.age?.toString() || '');
      setEditGender(clientData.gender || 'Male');
      setEditHeight(clientData.height?.toString() || '');
      setEditWeight(clientData.weight?.toString() || '');
      setEditGoal(clientData.goal || 'Fat Loss');
      setEditMedicalIssues(clientData.medical_issues || '');
      setEditNotes(clientData.notes || '');

      // 2. Fetch Measurements
      const { data: measData } = await supabase
        .from('measurements')
        .select('*')
        .eq('client_id', id)
        .order('date', { ascending: true });
      setMeasurements(measData || []);

      // 3. Fetch Photos
      const { data: photoData } = await supabase
        .from('progress_photos')
        .select('*')
        .eq('client_id', id)
        .order('uploaded_at', { ascending: false });
      setPhotos(photoData || []);

      // 4. Fetch Workouts
      const { data: wPlans } = await supabase
        .from('workout_plans')
        .select('*')
        .eq('client_id', id);
      setWorkoutPlans(wPlans || []);

      // 5. Fetch Diet
      const { data: dPlan } = await supabase
        .from('diet_plans')
        .select('*')
        .eq('client_id', id)
        .maybeSingle();
      
      if (dPlan) {
        setDietPlan(dPlan);
        setDietMeal1(dPlan.meal_1 || '');
        setDietMeal2(dPlan.meal_2 || '');
        setDietMeal3(dPlan.meal_3 || '');
        setDietProtein(dPlan.protein_target?.toString() || '');
        setDietCalories(dPlan.calories?.toString() || '');
      } else {
        setDietPlan(null);
      }

      // 6. Fetch Trainer Notes
      const { data: notesData } = await supabase
        .from('trainer_notes')
        .select('*')
        .eq('client_id', id)
        .order('created_at', { ascending: false });
      setNotes(notesData || []);

    } catch (err: any) {
      console.error('Error fetching client details:', err);
      toast.error('Could not find client profile.');
      router.push('/dashboard/clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    setIsMounted(true);
  }, [id]);

  // Profile Actions
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('clients')
        .update({
          name: editName,
          phone: editPhone,
          age: editAge ? parseInt(editAge) : null,
          gender: editGender,
          height: editHeight ? parseFloat(editHeight) : null,
          weight: editWeight ? parseFloat(editWeight) : null,
          goal: editGoal,
          medical_issues: editMedicalIssues || null,
          notes: editNotes || null
        })
        .eq('id', id);

      if (error) throw error;
      toast.success('Profile updated successfully!');
      setIsEditProfileOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Error updating profile');
    }
  };

  const handleDeleteClient = async () => {
    if (confirm(`Are you sure you want to permanently delete client profile: ${client?.name}? This action cannot be undone.`)) {
      try {
        const { error } = await supabase.from('clients').delete().eq('id', id);
        if (error) throw error;
        toast.success('Client profile deleted');
        router.push('/dashboard/clients');
      } catch (err: any) {
        toast.error(err.message || 'Error deleting client');
      }
    }
  };

  // BMI Calculation
  const calculateBMI = () => {
    if (!client?.weight || !client?.height) return null;
    const heightInMeters = client.height / 100;
    const bmi = client.weight / (heightInMeters * heightInMeters);
    
    let status = 'Normal';
    let color = 'text-rose-600';
    if (bmi < 18.5) {
      status = 'Underweight';
      color = 'text-blue-600';
    } else if (bmi >= 25 && bmi < 30) {
      status = 'Overweight';
      color = 'text-amber-605';
    } else if (bmi >= 30) {
      status = 'Obese';
      color = 'text-red-700';
    }
    
    return { value: bmi.toFixed(1), status, color };
  };

  // Measurement Actions
  const handleAddMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!measWeight) {
      toast.error('Weight is required');
      return;
    }
    try {
      const { error } = await supabase.from('measurements').insert({
        client_id: id,
        date: measDate,
        weight: parseFloat(measWeight),
        body_fat: measBodyFat ? parseFloat(measBodyFat) : null,
        chest: measChest ? parseFloat(measChest) : null,
        waist: measWaist ? parseFloat(measWaist) : null,
        arms: measArms ? parseFloat(measArms) : null,
        thigh: measThigh ? parseFloat(measThigh) : null
      });

      if (error) throw error;
      toast.success('Measurement logged successfully!');
      setIsAddMeasurementOpen(false);
      
      // Reset fields
      setMeasWeight('');
      setMeasBodyFat('');
      setMeasChest('');
      setMeasWaist('');
      setMeasArms('');
      setMeasThigh('');
      
      // Update weight in clients table to keep profile in sync
      await supabase.from('clients').update({ weight: parseFloat(measWeight) }).eq('id', id);

      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Error logging measurement');
    }
  };

  const handleDeleteMeasurement = async (measId: string) => {
    if (confirm('Delete this measurement entry?')) {
      try {
        const { error } = await supabase.from('measurements').delete().eq('id', measId);
        if (error) throw error;
        toast.success('Entry deleted');
        fetchData();
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete entry');
      }
    }
  };

  // Progress Photos Actions
  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (photoInputMode === 'url') {
      if (!photoUrlInput) {
        toast.error('Please input image URL');
        return;
      }
      setPhotoUploading(true);
      try {
        const { error } = await supabase.from('progress_photos').insert({
          client_id: id,
          image_url: photoUrlInput,
          photo_type: photoType
        });
        if (error) throw error;
        toast.success('Photo added!');
        setPhotoUrlInput('');
        fetchData();
      } catch (err: any) {
        toast.error(err.message || 'Failed to add image link');
      } finally {
        setPhotoUploading(false);
      }
      return;
    }

    if (!photoFile) {
      toast.error('Please choose a photo to upload');
      return;
    }

    setPhotoUploading(true);
    try {
      const fileExt = photoFile.name.split('.').pop();
      const fileName = `${id}/${Date.now()}_${photoType}.${fileExt}`;
      
      const { data, error: uploadError } = await supabase.storage
        .from('progress-photos')
        .upload(fileName, photoFile, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        throw new Error('Supabase Storage bucket "progress-photos" not initialized or connection failed. Try the URL Paste mode.');
      }

      const { data: { publicUrl } } = supabase.storage
        .from('progress-photos')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase.from('progress_photos').insert({
        client_id: id,
        image_url: publicUrl,
        photo_type: photoType
      });

      if (dbError) throw dbError;

      toast.success('Progress photo uploaded successfully!');
      setPhotoFile(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId: string, imageUrl: string) => {
    if (confirm('Permanently delete progress image?')) {
      try {
        const { error: dbError } = await supabase.from('progress_photos').delete().eq('id', photoId);
        if (dbError) throw dbError;
        
        if (imageUrl.includes('/progress-photos/')) {
          const pathParts = imageUrl.split('/progress-photos/');
          if (pathParts[1]) {
            const filePath = decodeURIComponent(pathParts[1]);
            await supabase.storage.from('progress-photos').remove([filePath]);
          }
        }

        toast.success('Photo removed');
        fetchData();
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete image');
      }
    }
  };

  // Workout Actions
  const handleEditWorkoutStart = () => {
    const currentDayWorkouts = workoutPlans.filter(w => w.day_name === activeDay);
    setEditedDayWorkouts(currentDayWorkouts.map(w => ({ ...w })));
    setIsEditingWorkout(true);
  };

  const handleAddWorkoutRow = () => {
    setEditedDayWorkouts([
      ...editedDayWorkouts,
      {
        day_name: activeDay,
        exercise_name: '',
        sets: 3,
        reps: '12',
        cardio: ''
      }
    ]);
  };

  const handleRemoveWorkoutRow = (index: number) => {
    setEditedDayWorkouts(editedDayWorkouts.filter((_, i) => i !== index));
  };

  const handleWorkoutFieldChange = (index: number, field: string, value: any) => {
    const updated = [...editedDayWorkouts];
    updated[index] = { ...updated[index], [field]: value };
    setEditedDayWorkouts(updated);
  };

  const handleSaveWorkout = async () => {
    const invalid = editedDayWorkouts.some(w => !w.exercise_name?.trim());
    if (invalid) {
      toast.error('All exercises must have a name');
      return;
    }

    try {
      setLoading(true);
      const { error: deleteError } = await supabase
        .from('workout_plans')
        .delete()
        .eq('client_id', id)
        .eq('day_name', activeDay);

      if (deleteError) throw deleteError;

      if (editedDayWorkouts.length > 0) {
        const insertRows = editedDayWorkouts.map(w => ({
          client_id: id,
          day_name: activeDay,
          exercise_name: w.exercise_name || '',
          sets: w.sets || null,
          reps: w.reps || null,
          cardio: w.cardio || null
        }));

        const { error: insertError } = await supabase
          .from('workout_plans')
          .insert(insertRows);

        if (insertError) throw insertError;
      }

      toast.success(`Workout routine for ${activeDay} updated!`);
      setIsEditingWorkout(false);
      fetchData();
    } catch (err: any) {
      toast.error('Failed to save workout routine');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Diet Plan Actions
  const handleSaveDiet = async (e: React.FormEvent) => {
    e.preventDefault();
    setDietSaving(true);
    try {
      const payload = {
        client_id: id,
        meal_1: dietMeal1 || null,
        meal_2: dietMeal2 || null,
        meal_3: dietMeal3 || null,
        protein_target: dietProtein ? parseInt(dietProtein) : null,
        calories: dietCalories ? parseInt(dietCalories) : null
      };

      if (dietPlan) {
        const { error } = await supabase
          .from('diet_plans')
          .update(payload)
          .eq('id', dietPlan.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('diet_plans')
          .insert(payload);
        if (error) throw error;
      }

      toast.success('Diet plan saved successfully!');
      fetchData();
    } catch (err: any) {
      toast.error('Error saving diet plan');
      console.error(err);
    } finally {
      setDietSaving(false);
    }
  };

  // Trainer Notes Actions
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const { error } = await supabase.from('trainer_notes').insert({
        client_id: id,
        note: newNote.trim()
      });

      if (error) throw error;
      toast.success('Note added');
      setNewNote('');
      fetchData();
    } catch (err: any) {
      toast.error('Failed to add note');
    }
  };

  const handleEditNoteStart = (noteId: string, noteText: string) => {
    setEditingNoteId(noteId);
    setEditingNoteText(noteText);
  };

  const handleSaveNoteEdit = async () => {
    if (!editingNoteText.trim()) return;
    try {
      const { error } = await supabase
        .from('trainer_notes')
        .update({ note: editingNoteText.trim() })
        .eq('id', editingNoteId);

      if (error) throw error;
      toast.success('Note updated');
      setEditingNoteId(null);
      fetchData();
    } catch (err: any) {
      toast.error('Failed to edit note');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (confirm('Delete this note?')) {
      try {
        const { error } = await supabase.from('trainer_notes').delete().eq('id', noteId);
        if (error) throw error;
        toast.success('Note deleted');
        fetchData();
      } catch (err: any) {
        toast.error('Failed to delete note');
      }
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (timeStr: string) => {
    try {
      return new Date(timeStr).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  if (loading && !client) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-rose-500/20 border-t-rose-500"></div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-20 text-slate-500 font-bold">
        Client not found.{' '}
        <Link href="/dashboard/clients" className="text-rose-600 hover:underline font-extrabold">
          Go back
        </Link>
      </div>
    );
  }

  const bmiDetails = calculateBMI();

  const chartData = measurements.map(m => ({
    dateStr: formatDate(m.date),
    Weight: m.weight,
    Fat: m.body_fat
  }));

  // ── PDF Download using jsPDF ──
  const handleDownloadPDF = async () => {
    const { default: jsPDF } = await import('jspdf');

    // Load watermark, certificate, and instagram images reliably with fetch
    let watermarkBase64: string | null = null;
    let certificateBase64: string | null = null;
    let instagramBase64: string | null = null;
    try {
      const [watermarkRes, certificateRes, instagramRes] = await Promise.all([
        fetch('/watermark.png').catch(() => null),
        fetch('/certificate.jpg').catch(() => null),
        fetch('/instagram.png').catch(() => null)
      ]);

      if (watermarkRes && watermarkRes.ok) {
        const blob = await watermarkRes.blob();
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });

        // Apply fade effect to the base64 image
        watermarkBase64 = await new Promise<string>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.globalAlpha = 0.08; // 8% opacity
              ctx.drawImage(img, 0, 0);
              resolve(canvas.toDataURL('image/jpeg', 0.6));
            } else {
              resolve(base64);
            }
          };
          img.onerror = () => resolve(base64);
          img.src = base64;
        });
      }

      if (certificateRes && certificateRes.ok) {
        const blob = await certificateRes.blob();
        certificateBase64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
      }

      if (instagramRes && instagramRes.ok) {
        const blob = await instagramRes.blob();
        instagramBase64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
      }
    } catch (e) {
      console.error('Failed to load assets via fetch', e);
    }

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = 210;
    const pageH = 297;
    const margin = 14;
    const colW = pageW - margin * 2;
    let y = 0;

    // Draw watermark helper
    const drawWatermark = () => {
      if (watermarkBase64) {
        // Draw to cover the FULL A4 page
        doc.addImage(watermarkBase64, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST');
      }
    };

    const addPage = () => { doc.addPage(); y = margin; drawWatermark(); };
    const checkY = (needed: number) => { if (y + needed > pageH - 14) addPage(); };

    // Draw watermark on page 1
    drawWatermark();

    // ── HEADER BANNER ──
    doc.setFillColor(0, 0, 0);
    doc.rect(0, 0, pageW, 28, 'F');
    doc.setFillColor(173, 255, 47);
    doc.rect(0, 28, pageW, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text('SUMIT KADAM FITNESS', margin, 14);
    doc.setFontSize(10);
    doc.setTextColor(173, 255, 47);
    doc.text('CLIENT PROFILE REPORT', margin, 22);

    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    doc.setFontSize(9);
    doc.setTextColor(180, 180, 180);
    doc.text(`Generated: ${today}`, pageW - margin, 22, { align: 'right' });

    y = 40;

    // ── CLIENT NAME BLOCK ──
    // Black left accent bar
    doc.setFillColor(0, 0, 0);
    doc.rect(margin, y, 4, 42, 'F');
    // Main block background
    doc.setFillColor(250, 250, 250);
    doc.rect(margin + 4, y, colW - 4, 42, 'F');
    // Border
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.8);
    doc.rect(margin, y, colW, 42, 'S');

    // Client Name — huge
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(10, 10, 10);
    doc.text(client!.name.toUpperCase(), margin + 9, y + 14);

    // Goal badge — on its own row below name
    const goalColor = client!.goal === 'Fat Loss' ? [251, 191, 36] : client!.goal === 'Muscle Gain' ? [220, 38, 38] : [59, 130, 246];
    doc.setFillColor(goalColor[0], goalColor[1], goalColor[2]);
    const goalLabel = client!.goal || 'N/A';
    const badgeW = goalLabel.length * 2.6 + 10;
    doc.roundedRect(margin + 9, y + 18, badgeW, 9, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(goalLabel.toUpperCase(), margin + 13, y + 24.5);

    // Details row — bold, bigger
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(50, 65, 85);
    const detailText = `Ph: ${client!.phone}   |   Joined: ${formatDate(client!.joining_date)}${client!.age ? `   |   Age: ${client!.age} yrs (${client!.gender})` : ''}`;
    doc.text(detailText, margin + 9, y + 36);

    y += 48;

    // ── SECTION: BODY STATS ──
    const drawSectionHeader = (title: string) => {
      checkY(14);
      doc.setFillColor(0, 0, 0);
      doc.rect(margin, y, colW, 10, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(173, 255, 47);
      doc.text(title.toUpperCase(), margin + 4, y + 7);
      y += 12;
    };

    const drawInfoBox = (label: string, value: string, x: number, bw: number) => {
      doc.setFillColor(248, 250, 252);
      doc.rect(x, y, bw, 18, 'F');
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.4);
      doc.rect(x, y, bw, 18, 'S');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(label.toUpperCase(), x + 4, y + 6);
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text(value || '-', x + 4, y + 14);
    };

    drawSectionHeader('Body Assessment');
    const bw4 = colW / 4;
    drawInfoBox('Height', client!.height ? `${client!.height} cm` : '-', margin, bw4 - 1);
    drawInfoBox('Weight', client!.weight ? `${client!.weight} kg` : '-', margin + bw4, bw4 - 1);
    drawInfoBox('BMI', bmiDetails ? `${bmiDetails.value} (${bmiDetails.status})` : '-', margin + bw4 * 2, bw4 - 1);
    drawInfoBox('Goal', client!.goal || '-', margin + bw4 * 3, bw4);
    y += 22;

    // Coaching Notes
    if (client!.notes) {
      checkY(24);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('TRAINER OBSERVATIONS / COACHING CARD', margin, y);
      y += 6;
      doc.setFillColor(255, 255, 230);
      const noteLines = doc.splitTextToSize(client!.notes, colW - 8);
      const noteH = noteLines.length * 5 + 6;
      checkY(noteH + 6);
      doc.rect(margin, y, colW, noteH, 'F');
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.4);
      doc.rect(margin, y, colW, noteH, 'S');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      doc.text(noteLines, margin + 4, y + 6);
      y += noteH + 8;
    }

    // Medical Issues
    if (client!.medical_issues) {
      checkY(24);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(220, 38, 38);
      doc.text('[!] MEDICAL HISTORY & INJURIES', margin, y);
      y += 6;
      const medLines = doc.splitTextToSize(client!.medical_issues, colW - 8);
      const medH = medLines.length * 5 + 6;
      doc.setFillColor(255, 240, 240);
      doc.rect(margin, y, colW, medH, 'F');
      doc.setDrawColor(220, 38, 38);
      doc.setLineWidth(0.5);
      doc.rect(margin, y, colW, medH, 'S');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      doc.text(medLines, margin + 4, y + 6);
      y += medH + 8;
    }

    // ── SECTION: MEASUREMENTS ──
    if (measurements.length > 0) {
      checkY(26);
      drawSectionHeader(`Body Measurements (${measurements.length} entries)`);
      const latest = [...measurements].reverse()[0];

      // LATEST ENTRY — split into 2 rows of 4 so date doesn't get cut off
      doc.setFillColor(173, 255, 47);
      doc.rect(margin, y, colW, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(0, 0, 0);
      doc.text('LATEST ENTRY', margin + 3, y + 5);
      y += 7;

      // Row 1: Date, Weight, Body Fat, Chest (4 boxes)
      const row1 = [
        { label: 'Date',     val: formatDate(latest.date) },
        { label: 'Weight',   val: latest.weight    ? `${latest.weight} kg`    : '-' },
        { label: 'Body Fat', val: latest.body_fat  ? `${latest.body_fat}%`    : '-' },
        { label: 'Chest',    val: latest.chest     ? `${latest.chest} in`     : '-' },
      ];
      const bw4a = colW / 4;
      row1.forEach((c, i) => drawInfoBox(c.label, c.val, margin + i * bw4a, bw4a - 0.5));
      y += 20;

      // Row 2: Waist, Arms, Thigh (3 boxes wider)
      const row2 = [
        { label: 'Waist', val: latest.waist ? `${latest.waist} in` : '-' },
        { label: 'Arms',  val: latest.arms  ? `${latest.arms} in`  : '-' },
        { label: 'Thigh', val: latest.thigh ? `${latest.thigh} in` : '-' },
      ];
      const bw3a = colW / 3;
      row2.forEach((c, i) => drawInfoBox(c.label, c.val, margin + i * bw3a, bw3a - 0.5));
      y += 22;

      // History table (up to 8 rows)
      const histRows = [...measurements].reverse().slice(0, 8);
      // Give Date column more space: 28mm, rest split evenly
      const dateColW = 32;
      const restW = (colW - dateColW) / 6;
      const thLabels = ['Date', 'Weight', 'Fat%', 'Chest', 'Waist', 'Arms', 'Thigh'];
      const thOffsets = [0, dateColW, dateColW + restW, dateColW + restW*2, dateColW + restW*3, dateColW + restW*4, dateColW + restW*5];
      const thWidths  = [dateColW, restW, restW, restW, restW, restW, restW];

      checkY(12);
      doc.setFillColor(30, 41, 59);
      doc.rect(margin, y, colW, 8, 'F');
      thLabels.forEach((h, i) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text(h, margin + thOffsets[i] + 2, y + 6);
      });
      y += 8;

      histRows.forEach((m, ri) => {
        checkY(8);
        doc.setFillColor(ri % 2 === 0 ? 248 : 241, ri % 2 === 0 ? 250 : 245, ri % 2 === 0 ? 252 : 248);
        doc.rect(margin, y, colW, 8, 'F');
        doc.setDrawColor(210, 210, 210);
        doc.setLineWidth(0.2);
        doc.line(margin, y + 8, margin + colW, y + 8);
        const vals = [
          formatDate(m.date),
          m.weight    ? `${m.weight} kg`   : '-',
          m.body_fat  ? `${m.body_fat}%`   : '-',
          m.chest     ? `${m.chest}"`      : '-',
          m.waist     ? `${m.waist}"`      : '-',
          m.arms      ? `${m.arms}"`       : '-',
          m.thigh     ? `${m.thigh}"`      : '-',
        ];
        vals.forEach((v, i) => {
          doc.setFont('helvetica', i === 0 ? 'bold' : 'normal');
          doc.setFontSize(8);
          doc.setTextColor(30, 41, 59);
          doc.text(v, margin + thOffsets[i] + 2, y + 6);
        });
        y += 8;
      });
      y += 7;
    }

    // ── SECTION: WORKOUT PLAN ──
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const daysWithWorkouts = days.filter(d => workoutPlans.some(w => w.day_name === d));
    if (daysWithWorkouts.length > 0) {
      checkY(26);
      drawSectionHeader('Weekly Workout Plan');
      daysWithWorkouts.forEach(day => {
        const exercises = workoutPlans.filter(w => w.day_name === day);
        checkY(12);
        doc.setFillColor(15, 23, 42);
        doc.rect(margin, y, colW, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(173, 255, 47);
        doc.text(day.toUpperCase(), margin + 4, y + 6);
        y += 8;
        exercises.forEach((ex, ei) => {
          checkY(8);
          doc.setFillColor(ei % 2 === 0 ? 248 : 241, ei % 2 === 0 ? 250 : 245, ei % 2 === 0 ? 252 : 248);
          doc.rect(margin, y, colW, 8, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(15, 23, 42);
          doc.text(ex.exercise_name, margin + 4, y + 6);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(100, 116, 139);
          const meta = [ex.sets ? `${ex.sets} sets` : '', ex.reps ? `${ex.reps} reps` : '', ex.cardio || ''].filter(Boolean).join('  |  ');
          doc.text(meta, margin + colW - 60, y + 6);
          y += 8;
        });
        y += 2;
      });
      y += 4;
    }

    // ── SECTION: DIET PLAN ──
    if (dietPlan) {
      checkY(26);
      drawSectionHeader('Nutrition & Diet Plan');
      if (dietPlan.calories || dietPlan.protein_target) {
        const bw2 = colW / 2;
        drawInfoBox('Target Calories', dietPlan.calories ? `${dietPlan.calories} kcal` : '-', margin, bw2 - 1);
        drawInfoBox('Protein Target', dietPlan.protein_target ? `${dietPlan.protein_target} g` : '-', margin + bw2, bw2);
        y += 22;
      }
      const meals = [
        { label: 'Meal 1 - Breakfast / Post-Workout', text: dietPlan.meal_1 },
        { label: 'Meal 2 - Lunch', text: dietPlan.meal_2 },
        { label: 'Meal 3 - Dinner', text: dietPlan.meal_3 },
      ].filter(m => m.text);
      meals.forEach(m => {
        checkY(26);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(m.label, margin, y);
        y += 6;
        const mLines = doc.splitTextToSize(m.text!, colW - 8);
        const mH = mLines.length * 5 + 6;
        doc.setFillColor(240, 253, 244);
        doc.rect(margin, y, colW, mH, 'F');
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.4);
        doc.rect(margin, y, colW, mH, 'S');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text(mLines, margin + 4, y + 6);
        y += mH + 8;
      });
    }

    // ── SECTION: TRAINER NOTES ──
    if (notes.length > 0) {
      checkY(26);
      drawSectionHeader(`Trainer Notes (${notes.length})`);
      notes.slice(0, 6).forEach((n, ni) => {
        const nLines = doc.splitTextToSize(n.note, colW - 12);
        const nH = nLines.length * 5 + 12;
        checkY(nH);
        doc.setFillColor(ni % 2 === 0 ? 248 : 244, ni % 2 === 0 ? 250 : 246, ni % 2 === 0 ? 252 : 250);
        doc.rect(margin, y, colW, nH, 'F');
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.4);
        doc.rect(margin, y, colW, nH, 'S');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(`${formatDate(n.created_at)} at ${formatTime(n.created_at)}`, margin + 4, y + 6);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text(nLines, margin + 4, y + 11);
      });
    }
    // ── SECTION: CERTIFICATION (Last Page) ──
    if (certificateBase64) {
      doc.addPage();
      drawWatermark();
      
      // Draw a section header on the certificate page
      doc.setFillColor(0, 0, 0);
      doc.rect(margin, margin, colW, 10, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(173, 255, 47);
      doc.text('TRAINER CERTIFICATION', margin + 4, margin + 7);

      // Certificate dimensions centered on the page
      const certW = colW;
      const certH = (colW * 3) / 4; // aspect ratio ~ 4:3
      const certY = margin + 18;
      doc.addImage(certificateBase64, 'JPEG', margin, certY, certW, certH, undefined, 'FAST');

      // Draw Instagram banner below the certificate
      if (instagramBase64) {
        const instaW = colW;
        const instaH = (colW * 35) / 100; // aspect ratio ~ 2.85:1
        const instaY = certY + certH + 12; // 12mm gap
        
        doc.addImage(instagramBase64, 'PNG', margin, instaY, instaW, instaH, undefined, 'FAST');
        
        // Add clickable link over the image
        doc.link(margin, instaY, instaW, instaH, { url: 'https://www.instagram.com/sumitkadamfitness/' });

        // Add a small helper text to indicate it's clickable
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('Click the banner above to follow on Instagram (@sumitkadamfitness)', margin, instaY + instaH + 5);
      }
    }

    // ── FOOTER on every page ──
    const totalPages = (doc as any).internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFillColor(0, 0, 0);
      doc.rect(0, pageH - 12, pageW, 12, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(173, 255, 47);
      doc.text('SUMIT KADAM FITNESS  -  CONFIDENTIAL CLIENT RECORD', margin, pageH - 5);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 5, { align: 'right' });
    }

    doc.save(`${client!.name.replace(/\s+/g, '_')}_Profile_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF downloaded!');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Navigation */}
      <div>
        <Link 
          href="/dashboard/clients" 
          className="inline-flex items-center text-xs font-extrabold text-slate-500 hover:text-rose-600 gap-1.5 transition-colors hover:underline"
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
          Back to Directory
        </Link>
      </div>

      {/* Profile Header */}
      <div className="brutal-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 border-[2.5px] border-slate-950 text-slate-950 shadow-[2.5px_2.5px_0px_0px_#000]">
            <User className="h-8 w-8 stroke-[2]" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-tight text-slate-950">{client.name}</h1>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border-2 border-slate-950 ${
                client.goal === 'Fat Loss' ? 'bg-amber-300 text-slate-955' :
                client.goal === 'Muscle Gain' ? 'bg-rose-300 text-slate-955' :
                'bg-blue-300 text-slate-955'
              }`}>
                {client.goal}
              </span>
            </div>
            <br />
        
            
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-800 font-bold">
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400 stroke-[2.5]" />
                {client.phone}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-800 stroke-[2.5]" />
                Joined: {formatDate(client.joining_date)}
              </span>
              {client.age && (
                <span>Age: {client.age} yrs ({client.gender})</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={handleDownloadPDF}
            className="brutal-btn-secondary px-4 py-2.5 text-xs gap-1.5 !bg-[#ADFF2F] !text-black hover:!bg-yellow-300 border-2 border-black shadow-[2px_2px_0px_0px_#000]"
          >
            <FileText className="h-4 w-4" />
            Download PDF
          </button>
          <button
            onClick={() => setIsEditProfileOpen(true)}
            className="brutal-btn-secondary px-4 py-2.5 text-xs gap-1.5"
          >
            <Edit3 className="h-4 w-4" />
            Edit Profile
          </button>
          <button
            onClick={handleDeleteClient}
            className="brutal-btn-primary px-4 py-2.5 text-xs gap-1.5 !bg-red-650 hover:!bg-red-700"
          >
            <Trash2 className="h-4 w-4" />
            Delete Profile
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b-2 border-slate-950 overflow-x-auto flex gap-2 scrollbar-none pb-0.5">
        {[
          { id: 'details', label: 'Details', icon: User },
          { id: 'measurements', label: 'Measurements', icon: Scale },
          { id: 'photos', label: 'Progress Photos', icon: ImageIcon },
          { id: 'workout', label: 'Workout Plan', icon: Dumbbell },
          { id: 'diet', label: 'Diet Plan', icon: Apple },
          { id: 'notes', label: 'Trainer Notes', icon: FileText }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-3 pt-2 text-xs font-black border-b-[3px] transition-all cursor-pointer px-4 ${
                isActive
                  ? 'border-slate-950 text-rose-600 bg-rose-50/70 rounded-t-xl'
                  : 'border-transparent text-slate-655 hover:text-slate-950'
              }`}
            >
              <tab.icon className="h-4 w-4 stroke-[2]" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="min-h-[400px]">
        {/* DETAILS TAB */}
        {activeTab === 'details' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              {/* Profile Bio */}
              <div className="brutal-panel p-6 space-y-4">
                <h3 className="text-lg font-black text-slate-950 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-rose-550 fill-rose-550" />
                  Assessment Bio
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
                  <div className="bg-slate-50 border-2 border-slate-950 rounded-xl p-3.5 shadow-[2px_2px_0px_0px_#000]">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Height</span>
                    <p className="mt-1 font-black text-slate-950 text-base">
                      {client.height ? `${client.height} cm` : 'Not recorded'}
                    </p>
                  </div>
                  <div className="bg-slate-50 border-2 border-slate-950 rounded-xl p-3.5 shadow-[2px_2px_0px_0px_#000]">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Weight</span>
                    <p className="mt-1 font-black text-slate-950 text-base">
                      {client.weight ? `${client.weight} kg` : 'Not recorded'}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider">Trainer Observation / Coaching Card</h4>
                  <p className="mt-2 text-sm text-slate-800 bg-slate-50 border-2 border-slate-950 rounded-xl p-4 leading-relaxed font-semibold whitespace-pre-line min-h-[80px]">
                    {client.notes || "No initial coaching card notes recorded. Update profile to add details."}
                  </p>
                </div>
              </div>

              {/* Medical Injuries */}
              <div className="brutal-panel p-6 space-y-4">
                <h3 className="text-lg font-black text-rose-600 uppercase tracking-wide">Medical History &amp; Injuries</h3>
                <p className="text-sm text-slate-800 bg-slate-50 border-2 border-slate-950 rounded-xl p-4 leading-relaxed font-semibold whitespace-pre-line min-h-[60px]">
                  {client.medical_issues || "No recorded injury reports or physical issues."}
                </p>
              </div>
            </div>

            {/* Sidebar Details (BMI, etc.) */}
            <div className="space-y-6">
              {/* BMI Card */}
              <div className="brutal-card p-6 text-center space-y-4">
                <h3 className="text-sm font-black text-slate-500 uppercase tracking-wider">BMI Calculator</h3>
                {bmiDetails ? (
                  <div className="space-y-2.5">
                    <div className="text-5xl font-black text-slate-950 tracking-tight">
                      {bmiDetails.value}
                    </div>
                    <div className={`text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full border-2 border-slate-950 inline-block bg-white shadow-[1.5px_1.5px_0px_0px_#000] ${bmiDetails.color}`}>
                      {bmiDetails.status}
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed px-2 font-bold mt-2">
                      BMI is computed from height ({client.height}cm) and current weight ({client.weight}kg).
                    </p>
                  </div>
                ) : (
                  <div className="text-slate-450 text-xs py-4 font-bold">
                    Please specify height and weight in profile to compute BMI index.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MEASUREMENTS TAB */}
        {activeTab === 'measurements' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-955">Body Measurement Progress</h3>
              <button
                onClick={() => setIsAddMeasurementOpen(true)}
                className="brutal-btn-primary px-4 py-2 text-xs gap-1.8"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Add Entry
              </button>
            </div>

            {/* Measurements Line Chart */}
            {isMounted && chartData.length > 0 && (
              <div className="brutal-panel p-5">
                <h4 className="text-xs font-black text-slate-500 mb-4 uppercase tracking-wider">Weight &amp; Fat Trends</h4>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="dateStr" stroke="#475569" fontSize={11} fontWeight="bold" />
                      <YAxis stroke="#475569" fontSize={11} fontWeight="bold" />
                      <Tooltip
                        contentStyle={{ background: '#ffffff', border: '3px solid #0f172a', borderRadius: '12px', boxShadow: '3px 3px 0px 0px #0f172a' }}
                        labelClassName="text-slate-950 font-black text-xs"
                      />
                      <Line type="monotone" dataKey="Weight" stroke="#f43f5e" strokeWidth={3} activeDot={{ r: 6, stroke: '#0f172a', strokeWidth: 2 }} name="Weight (kg)" />
                      <Line type="monotone" dataKey="Fat" stroke="#0f172a" strokeWidth={3} activeDot={{ r: 6, stroke: '#f43f5e', strokeWidth: 2 }} name="Body Fat %" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* History Table */}
            {measurements.length === 0 ? (
              <div className="brutal-card p-12 text-center text-slate-700 bg-white font-bold text-sm">
                No logs recorded yet. Create one using the &quot;Add Entry&quot; button.
              </div>
            ) : (
              <div className="brutal-panel overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y-2 divide-slate-950">
                    <thead className="bg-slate-100">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Date</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Weight</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Chest</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Waist</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Arms</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Thigh</th>
                        <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Body Fat</th>
                        <th className="px-6 py-4 text-right text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-slate-150">
                      {[...measurements].reverse().map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-950 font-black">{formatDate(m.date)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-bold">{m.weight ? `${m.weight} kg` : '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-bold">{m.chest ? `${m.chest} in` : '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-bold">{m.waist ? `${m.waist} in` : '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-bold">{m.arms ? `${m.arms} in` : '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-bold">{m.thigh ? `${m.thigh} in` : '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-rose-600">{m.body_fat ? `${m.body_fat}%` : '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                            <button
                              onClick={() => handleDeleteMeasurement(m.id)}
                              className="p-1.5 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 hover:text-rose-600 shadow-[1.5px_1.5px_0px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] transition-all cursor-pointer"
                              title="Delete log"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PROGRESS PHOTOS TAB */}
        {activeTab === 'photos' && (
          <div className="space-y-6">
            <div className="brutal-panel p-6 space-y-4">
              <h3 className="text-lg font-black text-slate-955">Log Progress Photo</h3>
              <form onSubmit={handleAddPhoto} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Angle View</label>
                    <select value={photoType} onChange={(e) => setPhotoType(e.target.value as any)} className="mt-2 brutal-input w-full py-2.5">
                      <option value="front">Front View</option>
                      <option value="side">Side View</option>
                      <option value="back">Back View</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Method</label>
                    <div className="mt-2 flex border-2 border-slate-950 rounded-xl bg-white p-1">
                      <button type="button" onClick={() => setPhotoInputMode('file')} className={`flex-1 py-1.5 text-xs font-black rounded-lg transition-all cursor-pointer ${photoInputMode === 'file' ? 'bg-rose-100 text-rose-700 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_#000]' : 'text-slate-500 hover:text-slate-800'}`}>File Upload</button>
                      <button type="button" onClick={() => setPhotoInputMode('url')} className={`flex-1 py-1.5 text-xs font-black rounded-lg transition-all cursor-pointer ${photoInputMode === 'url' ? 'bg-rose-100 text-rose-700 border-2 border-slate-950 shadow-[1.5px_1.5px_0px_0px_#000]' : 'text-slate-500 hover:text-slate-800'}`}>Paste URL</button>
                    </div>
                  </div>
                  <div className="sm:col-span-1 flex flex-col justify-end">
                    {photoInputMode === 'file' ? (
                      <div className="relative">
                        <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="hidden" id="photo-file-upload" />
                        <label htmlFor="photo-file-upload" className="flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-slate-950 bg-slate-50 py-2.5 px-4 text-xs font-black text-slate-600 hover:text-slate-950 hover:bg-white hover:border-solid cursor-pointer transition shadow-[1.5px_1.5px_0px_0px_#000]">
                          <Upload className="h-4 w-4 text-slate-500" />
                          {photoFile ? photoFile.name : 'Select Image File'}
                        </label>
                      </div>
                    ) : (
                      <input type="url" placeholder="https://example.com/photo.jpg" value={photoUrlInput} onChange={(e) => setPhotoUrlInput(e.target.value)} className="mt-2 brutal-input w-full py-2.5" />
                    )}
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={photoUploading} className="brutal-btn-primary px-6 py-2.5 text-xs gap-2">
                    {photoUploading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><Upload className="h-4 w-4" />Upload Image</>}
                  </button>
                </div>
              </form>
            </div>

            {photos.length === 0 ? (
              <div className="brutal-card p-12 text-center text-slate-705 bg-white font-bold text-sm">No transformation photos added yet.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {photos.map((p) => (
                  <div key={p.id} className="brutal-card overflow-hidden group relative">
                    <div className="aspect-[3/4] relative overflow-hidden bg-slate-100 flex items-center justify-center">
                      <img src={p.image_url} alt={`${p.photo_type} view`} className="object-cover w-full h-full group-hover:scale-103 transition-transform duration-500" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                    </div>
                    <div className="p-4 bg-slate-50 border-t-2 border-slate-950 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-rose-500/20 bg-rose-50">{p.photo_type}</span>
                        <p className="text-[10px] text-slate-500 mt-1.5 font-bold">{formatDate(p.uploaded_at)}</p>
                      </div>
                      <button onClick={() => handleDeletePhoto(p.id, p.image_url)} className="p-1.5 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 hover:text-rose-600 shadow-[1.5px_1.5px_0px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] transition cursor-pointer" title="Delete photo">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* WORKOUT TAB */}
        {activeTab === 'workout' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none border-b-2 border-slate-205">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                  <button
                    key={day}
                    onClick={() => {
                      if (isEditingWorkout) {
                        if (confirm('Discard unsaved workout edits?')) { setIsEditingWorkout(false); setActiveDay(day); }
                      } else { setActiveDay(day); }
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer border-2 ${activeDay === day ? 'bg-rose-100 text-rose-750 border-slate-950 shadow-[2px_2px_0px_0px_#000] font-black' : 'text-slate-500 hover:text-slate-905 border-transparent'}`}
                  >
                    {day.substring(0, 3)}
                  </button>
                ))}
              </div>
              {!isEditingWorkout && (
                <button onClick={handleEditWorkoutStart} className="brutal-btn-secondary px-4 py-2 text-xs gap-1.5 self-end sm:self-auto">
                  <Edit3 className="h-4 w-4" /> Edit Routine
                </button>
              )}
            </div>

            {isEditingWorkout ? (
              <div className="brutal-panel p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-950">Modify {activeDay} Routine</h4>
                  <button type="button" onClick={handleAddWorkoutRow} className="flex items-center gap-1 text-xs font-black text-rose-600 hover:underline cursor-pointer">
                    <Plus className="h-4 w-4 stroke-[2.5]" /> Add Exercise
                  </button>
                </div>
                {editedDayWorkouts.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-xs border-2 border-dashed border-slate-950 rounded-xl font-bold">No exercises. Click &quot;Add Exercise&quot; to begin building.</div>
                ) : (
                  <div className="space-y-4">
                    {editedDayWorkouts.map((row, index) => (
                      <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-slate-50 border-2 border-slate-950 rounded-xl p-4 relative group shadow-[2px_2px_0px_0px_#000]">
                        <div className="sm:col-span-5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Exercise Name</label>
                          <input type="text" required placeholder="e.g. Incline Bench Press" value={row.exercise_name || ''} onChange={(e) => handleWorkoutFieldChange(index, 'exercise_name', e.target.value)} className="mt-1 brutal-input w-full py-2 px-3 text-xs" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Sets</label>
                          <input type="number" placeholder="3" value={row.sets ?? ''} onChange={(e) => handleWorkoutFieldChange(index, 'sets', e.target.value ? parseInt(e.target.value) : null)} className="mt-1 brutal-input w-full py-2 px-3 text-xs" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Reps</label>
                          <input type="text" placeholder="e.g. 10-12" value={row.reps || ''} onChange={(e) => handleWorkoutFieldChange(index, 'reps', e.target.value)} className="mt-1 brutal-input w-full py-2 px-3 text-xs" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Cardio / Extra</label>
                          <input type="text" placeholder="e.g. 10 mins" value={row.cardio || ''} onChange={(e) => handleWorkoutFieldChange(index, 'cardio', e.target.value)} className="mt-1 brutal-input w-full py-2 px-3 text-xs" />
                        </div>
                        <div className="sm:col-span-1 flex justify-end">
                          <button type="button" onClick={() => handleRemoveWorkoutRow(index)} className="p-2 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 hover:text-rose-600 shadow-[1.5px_1.5px_0px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] transition cursor-pointer">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-3 justify-end pt-4 border-t-2 border-slate-950">
                  <button type="button" onClick={() => setIsEditingWorkout(false)} className="brutal-btn-secondary px-5 py-2">Cancel</button>
                  <button type="button" onClick={handleSaveWorkout} className="brutal-btn-primary px-6 py-2">Save Program</button>
                </div>
              </div>
            ) : (
              <div>
                {workoutPlans.filter(w => w.day_name === activeDay).length === 0 ? (
                  <div className="brutal-card p-12 text-center text-slate-705 bg-white font-bold text-sm">No exercises assigned for {activeDay}. Click &quot;Edit Routine&quot; to define workout items.</div>
                ) : (
                  <div className="brutal-panel overflow-hidden">
                    <table className="min-w-full divide-y-2 divide-slate-950">
                      <thead className="bg-slate-100">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Exercise</th>
                          <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Sets</th>
                          <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Reps</th>
                          <th className="px-6 py-4 text-left text-xs font-black text-slate-950 uppercase tracking-wider border-b-[3px] border-slate-950">Cardio / Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y-2 divide-slate-150">
                        {workoutPlans.filter(w => w.day_name === activeDay).map((w) => (
                          <tr key={w.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-slate-950">{w.exercise_name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-bold">{w.sets || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-bold">{w.reps || '-'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium italic">{w.cardio || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* DIET TAB */}
        {activeTab === 'diet' && (
          <div className="brutal-panel p-6">
            <h3 className="text-lg font-black text-slate-950 mb-6">Nutrition &amp; Meal Targets</h3>
            <form onSubmit={handleSaveDiet} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b-2 border-slate-950">
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Target Calories (kcal)</label>
                  <input type="number" placeholder="2200" value={dietCalories} onChange={(e) => setDietCalories(e.target.value)} className="mt-2 brutal-input w-full py-2.5 px-4" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Target Protein (grams)</label>
                  <input type="number" placeholder="150" value={dietProtein} onChange={(e) => setDietProtein(e.target.value)} className="mt-2 brutal-input w-full py-2.5 px-4" />
                </div>
              </div>
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Meal 1 (Breakfast / Post-workout)</label>
                  <textarea placeholder="e.g. 4 egg whites, 2 whole eggs, 60g oats, 1 scoop whey" value={dietMeal1} onChange={(e) => setDietMeal1(e.target.value)} rows={2} className="mt-2 brutal-input w-full py-2.5 px-4 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Meal 2 (Lunch)</label>
                  <textarea placeholder="e.g. 150g grilled chicken breast, 100g white rice, steamed broccoli" value={dietMeal2} onChange={(e) => setDietMeal2(e.target.value)} rows={2} className="mt-2 brutal-input w-full py-2.5 px-4 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Meal 3 (Dinner)</label>
                  <textarea placeholder="e.g. 150g paneer or fish, green salad, 1 roti" value={dietMeal3} onChange={(e) => setDietMeal3(e.target.value)} rows={2} className="mt-2 brutal-input w-full py-2.5 px-4 text-sm" />
                </div>
              </div>
              <div className="flex justify-end pt-4 border-t-2 border-slate-955">
                <button type="submit" disabled={dietSaving} className="brutal-btn-primary px-6 py-2.5 text-xs gap-2">
                  {dietSaving ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><CheckCircle className="h-4 w-4" />Save Nutrition Plan</>}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* NOTES TAB */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <div className="brutal-panel p-5">
              <h3 className="text-xs font-black text-slate-950 uppercase tracking-wider mb-3">Add Trainer Note</h3>
              <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-3 items-end">
                <div className="w-full flex-grow">
                  <textarea placeholder="Record compliance, behavioral shifts, session difficulty, etc..." value={newNote} onChange={(e) => setNewNote(e.target.value)} rows={2} className="brutal-input w-full py-2.5 px-4 text-xs font-semibold" />
                </div>
                <button type="submit" className="brutal-btn-primary px-5 py-3 text-xs w-full sm:w-auto">Post Note</button>
              </form>
            </div>

            {notes.length === 0 ? (
              <div className="brutal-card p-12 text-center text-slate-705 bg-white font-bold text-sm">No coaching notes posted yet.</div>
            ) : (
              <div className="space-y-4">
                {notes.map((note) => (
                  <div key={note.id} className="brutal-card p-5">
                    {editingNoteId === note.id ? (
                      <div className="space-y-3">
                        <textarea value={editingNoteText} onChange={(e) => setEditingNoteText(e.target.value)} rows={3} className="brutal-input w-full py-2.5 px-4 text-sm" />
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setEditingNoteId(null)} className="brutal-btn-secondary px-3 py-1.5 text-xs">Cancel</button>
                          <button onClick={handleSaveNoteEdit} className="brutal-btn-primary px-4 py-1.5 text-xs">Save Note</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between text-xs text-slate-500 font-extrabold mb-3">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 stroke-[2.5]" />
                            {formatDate(note.created_at)} at {formatTime(note.created_at)}
                          </span>
                          <div className="flex gap-2.5">
                            <button onClick={() => handleEditNoteStart(note.id, note.note)} className="p-1 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 hover:text-rose-600 shadow-[1.5px_1.5px_0px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] transition cursor-pointer" title="Edit note"><Edit3 className="h-3.5 w-3.5" /></button>
                            <button onClick={() => handleDeleteNote(note.id)} className="p-1 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 hover:text-rose-600 shadow-[1.5px_1.5px_0px_0px_#000] active:translate-x-[0.5px] active:translate-y-[0.5px] transition cursor-pointer" title="Delete note"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap font-semibold">{note.note}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>


      {/* EDIT PROFILE MODAL */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsEditProfileOpen(false)} />
          
          <div className="relative w-full max-w-lg bg-white rounded-3xl border-[3px] border-slate-950 shadow-[6px_6px_0px_0px_#000] overflow-y-auto max-h-[90vh] p-6 z-10 animate-fade-in">
            <div className="flex items-center justify-between border-b-[3px] border-slate-950 pb-4 mb-5">
              <h2 className="text-xl font-black text-slate-955">Edit Client Profile</h2>
              <button onClick={() => setIsEditProfileOpen(false)} className="p-2 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 shadow-[2px_2px_0px_0px_#000] cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Phone */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Phone</label>
                  <input
                    type="tel"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Age */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Age</label>
                  <input
                    type="number"
                    value={editAge}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '') {
                        setEditAge('');
                        return;
                      }
                      const numVal = parseInt(val, 10);
                      if (numVal > 90) {
                        setEditAge('90');
                      } else if (numVal < 0) {
                        setEditAge('0');
                      } else {
                        setEditAge(val);
                      }
                    }}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Gender</label>
                  <select
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Height */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Height (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editHeight}
                    onChange={(e) => setEditHeight(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editWeight}
                    onChange={(e) => setEditWeight(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Goal */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Primary Goal</label>
                  <select
                    value={editGoal}
                    onChange={(e) => setEditGoal(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  >
                    <option value="Fat Loss">Fat Loss</option>
                    <option value="Muscle Gain">Muscle Gain</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              {/* Injuries */}
              <div>
                <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Injuries / Medical History</label>
                <textarea
                  value={editMedicalIssues}
                  onChange={(e) => setEditMedicalIssues(e.target.value)}
                  rows={2}
                  className="mt-2 brutal-input w-full py-2.5 px-4 text-sm"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Coaching Bio Notes</label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={3}
                  className="mt-2 brutal-input w-full py-2.5 px-4 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t-2 border-slate-950">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="brutal-btn-secondary w-1/3 py-3 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brutal-btn-primary w-2/3 py-3 text-sm"
                >
                  Update Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MEASUREMENT MODAL */}
      {isAddMeasurementOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddMeasurementOpen(false)} />
          
          <div className="relative w-full max-w-md bg-white rounded-3xl border-[3px] border-slate-950 shadow-[6px_6px_0px_0px_#000] p-6 z-10 animate-fade-in">
            <div className="flex items-center justify-between border-b-[3px] border-slate-955 pb-4 mb-4">
              <h2 className="text-xl font-black text-slate-950">Log Metrics Entry</h2>
              <button onClick={() => setIsAddMeasurementOpen(false)} className="p-2 rounded-xl text-slate-900 border-2 border-slate-950 bg-white hover:bg-rose-50 shadow-[2px_2px_0px_0px_#000] cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddMeasurement} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Weight */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Weight (kg) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="70.0"
                    value={measWeight}
                    onChange={(e) => setMeasWeight(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Body Fat % */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Body Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="15.5"
                    value={measBodyFat}
                    onChange={(e) => setMeasBodyFat(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Chest */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Chest (inches)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="40"
                    value={measChest}
                    onChange={(e) => setMeasChest(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Waist */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Waist (inches)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="32"
                    value={measWaist}
                    onChange={(e) => setMeasWaist(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Arms */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Arms (inches)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="14.5"
                    value={measArms}
                    onChange={(e) => setMeasArms(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Thigh */}
                <div>
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Thigh (inches)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="22"
                    value={measThigh}
                    onChange={(e) => setMeasThigh(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>

                {/* Log Date */}
                <div className="col-span-2">
                  <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Entry Log Date</label>
                  <input
                    type="date"
                    required
                    value={measDate}
                    onChange={(e) => setMeasDate(e.target.value)}
                    className="mt-2 brutal-input w-full py-2.5 px-4"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t-2 border-slate-950">
                <button
                  type="button"
                  onClick={() => setIsAddMeasurementOpen(false)}
                  className="brutal-btn-secondary w-1/3 py-3 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brutal-btn-primary w-2/3 py-3 text-sm"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
