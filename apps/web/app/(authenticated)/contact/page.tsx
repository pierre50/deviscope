"use client";

import React, { useState } from "react";
import { Mail, MessageSquare, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function ContactPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSent, setIsSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSent(true);
            toast.success("Message envoyé avec succès !");
        }, 1500);
    };

    return (
        <div className="min-h-[calc(100-rem)] bg-slate-50/50 py-12 px-6">
            <div className="max-w-5xl mx-auto">
                <div className="text-center space-y-4 mb-12">
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
                        Comment pouvons-nous vous aider ?
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Une question sur une expertise, un problème technique ou une demande de partenariat ? Notre équipe vous répond sous 24h.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-4">
                        <Card className="border-none shadow-sm">
                            <CardContent className="p-6 flex items-start gap-4">
                                <div className="p-2 bg-blue-50 rounded-lg">
                                    <Mail className="text-blue-600" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900">Email</h3>
                                    <p className="text-sm text-muted-foreground">contact@deviscope.com</p>
                                </div>
                            </CardContent>
                        </Card>
                        
                        <Card className="border-none shadow-sm">
                            <CardContent className="p-6 flex items-start gap-4">
                                <div className="p-2 bg-green-50 rounded-lg">
                                    <MessageSquare className="text-green-600" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900">Support</h3>
                                    <p className="text-sm text-muted-foreground">Disponible du lun-ven</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="md:col-span-2 border-none shadow-md">
                        <CardContent className="p-8">
                            {isSent ? (
                                <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                                    <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                        <CheckCircle2 size={32} />
                                    </div>
                                    <h2 className="text-2xl font-bold">C'est envoyé !</h2>
                                    <p className="text-muted-foreground">Merci pour votre message. Nous reviendrons vers vous très rapidement.</p>
                                    <Button variant="outline" onClick={() => setIsSent(false)}>Envoyer un autre message</Button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Votre nom</label>
                                            <Input placeholder="Jean Dupont" required />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Email professionnel</label>
                                            <Input type="email" placeholder="jean@entreprise.fr" required />
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Sujet</label>
                                        <Input placeholder="Comment puis-je..." required />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Message</label>
                                        <Textarea 
                                            placeholder="Dites-nous en plus sur votre besoin..." 
                                            className="min-h-[150px] resize-none"
                                            required 
                                        />
                                    </div>

                                    <Button type="submit" className="w-full sm:w-auto gap-2" loading={isSubmitting}>
                                        <Send size={16} />
                                        Envoyer mon message
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}