import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ArrowLeft, BookOpen } from "lucide-react";
import FloatingHeader from "@/components/FloatingHeader";
import { motion } from "framer-motion";

interface Class {
  id: string;
  name: string;
  subject: string;
  grade_level: string | null;
  description: string | null;
}

const Classes = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    grade_level: "",
    description: "",
  });

  useEffect(() => {
    checkAuth();
    fetchClasses();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
    }
  };

  const fetchClasses = async () => {
    try {
      const { data, error } = await supabase
        .from("classes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setClasses(data || []);
    } catch (error: any) {
      toast.error("Failed to load classes");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      if (editingClass) {
        const { error } = await supabase
          .from("classes")
          .update(formData)
          .eq("id", editingClass.id);

        if (error) throw error;
        toast.success("Class updated successfully");
      } else {
        const { error } = await supabase
          .from("classes")
          .insert([{ ...formData, user_id: session.user.id }]);

        if (error) throw error;
        toast.success("Class created successfully");
      }

      setIsDialogOpen(false);
      setEditingClass(null);
      setFormData({ name: "", subject: "", grade_level: "", description: "" });
      fetchClasses();
    } catch (error: any) {
      toast.error(error.message || "Failed to save class");
    }
  };

  const handleEdit = (classItem: Class) => {
    setEditingClass(classItem);
    setFormData({
      name: classItem.name,
      subject: classItem.subject,
      grade_level: classItem.grade_level || "",
      description: classItem.description || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this class?")) return;

    try {
      const { error } = await supabase
        .from("classes")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Class deleted successfully");
      fetchClasses();
    } catch (error: any) {
      toast.error("Failed to delete class");
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingClass(null);
    setFormData({ name: "", subject: "", grade_level: "", description: "" });
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <FloatingHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/dashboard")}
              className="rounded-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
                My Classes
              </h1>
              <p className="text-xs text-muted-foreground font-medium">Manage your teaching classes</p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleDialogClose()} className="rounded-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Class
              </Button>
            </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="text-2xl font-display font-bold">{editingClass ? "Edit Class" : "Add New Class"}</DialogTitle>
                  <DialogDescription className="font-medium">
                    {editingClass ? "Update" : "Create"} a class that you teach
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Class Name *</Label>
                    <Input
                      id="name"
                      placeholder="e.g., Algebra II"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      placeholder="e.g., Mathematics"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="grade_level">Grade Level</Label>
                    <Input
                      id="grade_level"
                      placeholder="e.g., 10th Grade"
                      value={formData.grade_level}
                      onChange={(e) => setFormData({ ...formData, grade_level: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Brief description of the class..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button type="button" variant="outline" onClick={handleDialogClose}>
                      Cancel
                    </Button>
                    <Button type="submit" className="font-semibold">
                      {editingClass ? "Update" : "Create"} Class
                    </Button>
                  </div>
                </form>
              </DialogContent>
          </Dialog>
        </div>
      </FloatingHeader>

      <main className="container mx-auto px-6 py-8 mt-8">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading classes...</div>
        ) : classes.length === 0 ? (
          <Card className="p-12 text-center shadow-card">
            <div className="max-w-md mx-auto">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-display font-bold mb-2">No classes yet</h3>
            <p className="text-muted-foreground mb-6 font-medium">
              Add your first class to organize your practice sessions
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="font-semibold">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Class
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((classItem, index) => (
              <motion.div
                key={classItem.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="shadow-card hover:shadow-soft transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-2xl font-display font-bold mb-1">{classItem.name}</CardTitle>
                      <CardDescription className="text-primary font-semibold">
                        {classItem.subject}
                      </CardDescription>
                      {classItem.grade_level && (
                        <CardDescription className="mt-1">
                          {classItem.grade_level}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                {classItem.description && (
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{classItem.description}</p>
                  </CardContent>
                )}
                <CardContent className="pt-0">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(classItem)}
                    >
                      <Pencil className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(classItem.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Classes;
