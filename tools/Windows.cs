// Standalone Windows entry point for the embedded offline WebGL file.
using System;
using System.IO;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
using System.Security.Cryptography;
[assembly: AssemblyTitle("Stargate Command 4.6 - Prop and Microgeometry Overhaul")]
[assembly: AssemblyProduct("Stargate Command - Offline WebGL")]
[assembly: AssemblyVersion("4.6.0.0")]
class Gateroom {
    const string Page = "Stargate-Command-v4.6.html";
    static string Tag(byte[] bytes) {
        using (var h=SHA256.Create()) return BitConverter.ToString(h.ComputeHash(bytes)).Replace("-","");
    }
    [STAThread]
    static int Main(string[] args) {
        try {
            byte[] data;
            using (var src=Assembly.GetExecutingAssembly().GetManifestResourceStream(Page))
            using (var buffer=new MemoryStream()) {src.CopyTo(buffer);data=buffer.ToArray();}
            string hash=Tag(data);
            if(args.Length>0 && args[0]=="--verify"){
                if(args.Length!=2)return 2;
                var target=File.ReadAllBytes(args[1]);
                if(target.Length!=data.Length)return 1;
                for(int i=0;i<target.Length;i++)if(target[i]!=data[i])return 1;
                return 0;
            }
            var folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"StargateCommand",hash.Substring(0,20));
            Directory.CreateDirectory(folder);
            var file=Path.Combine(folder,Page);
            if (!File.Exists(file))using(var dst=new FileStream(file,FileMode.CreateNew,FileAccess.Write)) dst.Write(data,0,data.Length);
            if(Tag(File.ReadAllBytes(file))!=hash)throw new IOException("De lokale kopie is gewijzigd. Open de meegeleverde HTML rechtstreeks.");
            string url=new Uri(file).AbsoluteUri;
            string[] browserNames={"Google\\Chrome\\Application\\chrome.exe","Microsoft\\Edge\\Application\\msedge.exe"};
            foreach(string name in browserNames)foreach(var location in new [] {Environment.SpecialFolder.ProgramFiles,Environment.SpecialFolder.ProgramFilesX86,Environment.SpecialFolder.LocalApplicationData}){
                string browser=Path.Combine(Environment.GetFolderPath(location),name);
                if(!File.Exists(browser))continue;
                Process.Start(new ProcessStartInfo(browser,"--app=\""+url+"\" --start-maximized"){UseShellExecute=false});
                return 0;
            }
            Process.Start(new ProcessStartInfo(file){UseShellExecute=true});
            return 0;
        }catch(Exception e){
            if(args.Length>0&&args[0]=="--verify")return 2;
            MessageBox.Show(e.Message+"\nOpen anders "+Page+" in Chrome of Edge.","Stargate Command",MessageBoxButtons.OK,MessageBoxIcon.Information);
            return 2;
        }
    }
}
