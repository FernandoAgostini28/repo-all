import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'app-novo-musica',
    templateUrl: './novo.component.html',
    styleUrls: ['./novo.component.scss']
})
export class NovoComponent {
    musica = {
        titulo: '',
        artista: '',
        album: '',
        genero: '',
        ano: null
    };
    msg = '';

    constructor(private http: HttpClient) { }

    onSubmit() {
        this.http.post('http://localhost:3007/api/musicas', this.musica).subscribe({
            next: (res) => {
                this.msg = 'Música criada com sucesso!';
            },
            error: (err) => {
                this.msg = 'Erro ao criar música';
                console.error(err);
            }
        });
    }
}
