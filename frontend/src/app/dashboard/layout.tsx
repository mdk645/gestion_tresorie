import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar />
            <main className="flex-1 overflow-y-auto w-full">
                {/* Simple Top Header */}
                <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-md border-b border-border/50 h-16 flex items-center px-8 shadow-sm justify-end">
                    <div className="flex items-center gap-4">
                        <button className="p-2 rounded-full hover:bg-black/5 text-foreground/70 transition-colors">
                            🔔
                        </button>
                        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-blue-300 shadow-md"></div>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
