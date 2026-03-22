import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hello',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hello.component.html',
  styleUrls: ['./hello.component.scss']
})
export class HelloComponent implements OnInit {
  message: string = '';
  backendUrl: string = '';
  loading: boolean = false;
  error: string | null = null;
  buttonClicked: boolean = false;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    // Get backend URL from environment
    const port = window.location.port;
    const backendPort = port ? String(Number(port) - 1000) : '3000'; // Derive backend port
    this.backendUrl = `http://${window.location.hostname}:${backendPort}`;
    this.fetchHello();
  }

  fetchHello(): void {
    this.loading = true;
    this.error = null;

    this.http.get<any>(`${this.backendUrl}/api/hello`).subscribe(
      (response) => {
        this.message = response.message;
        this.loading = false;
      },
      (error) => {
        this.error = `Error fetching from backend: ${error.message}`;
        this.loading = false;
      }
    );
  }

  onOkButtonClick(): void {
    this.buttonClicked = true;
    this.message = 'Hello World - Button Clicked! ✓';
  }
}
